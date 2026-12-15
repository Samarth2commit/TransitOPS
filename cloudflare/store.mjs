import { emptyFleet } from '../frontend/src/domain/fleet.js';

// Keep large receipt photos in separate records. A D1 batch returns a consistent revision.
export async function snapshot(db) {
  const [state, records, deliveries] = await db.batch([
    db.prepare('SELECT revision FROM fleet_state WHERE id=1'),
    db.prepare('SELECT collection,id,payload FROM records ORDER BY rowid DESC'),
    db.prepare('SELECT id,status,updated,previous FROM delivery')
  ]);
  const fleet = emptyFleet();
  const prior = new Map();
  for (const row of records.results) {
    fleet[row.collection].push(JSON.parse(row.payload));
    prior.set(row.collection + '/' + row.id, row);
  }
  return { revision:state.results[0].revision, fleet, prior, deliveries:deliveries.results };
}

export function addStatuses(fleet, deliveries) {
  const states = new Map(deliveries.map(d=>[d.id,d]));
  for (const n of fleet.notifications) {
    const status = states.get(n.id);
    if (!status) continue;
    n.status = status.status;
    n.checkedAt = new Date(status.updated).toISOString();
    n.history = JSON.parse(status.previous || '[]');
  }
}

export async function save(db, state, pending) {
  // A stale writer fails the named CHECK, rolling back all records and outbound jobs.
  const writes = [db.prepare('UPDATE fleet_state SET revision=CASE WHEN revision=? THEN revision+1 ELSE -1 END WHERE id=1').bind(state.revision)];
  for (const [name, list] of Object.entries(state.fleet)) {
    for (let i=list.length-1;i>=0;i--) {
      const item = list[i];
      const key = name + '/' + item.id;
      const json = JSON.stringify(item);
      if (state.prior.get(key)?.payload !== json) {
        writes.push(db.prepare('INSERT INTO records(collection,id,payload) VALUES (?,?,?) ON CONFLICT(collection,id) DO UPDATE SET payload=excluded.payload').bind(name,item.id,json));
      }
      state.prior.delete(key);
    }
  }
  for (const row of state.prior.values()) {
    writes.push(db.prepare('DELETE FROM records WHERE collection=? AND id=?').bind(row.collection,row.id));
  }
  for (const n of pending) {
    writes.push(db.prepare('INSERT INTO delivery (id,channel,status,updated) VALUES (?,?,?,?)').bind(n.id,n.channel,'pending',Date.now()));
  }
  await db.batch(writes);
}

export async function setDelivery(db,id,status,providerId=null) {
  const updated = Date.now();
  await db.prepare("UPDATE delivery SET previous=json_insert(COALESCE(previous,'[]'),'$[#]',json_object('status',status,'time',updated)), status=?, provider_id=COALESCE(?,provider_id), updated=? WHERE id=? AND status<>?").bind(status,providerId,updated,id,status).run();
}
