const fields = {
  vehicles: ['id', 'reg', 'name', 'type', 'capacity', 'odometer', 'cost', 'status', 'avgFuel'],
  trips: ['tripNumber', 'source', 'destination', 'cargoWeight', 'distance', 'vehicleName', 'driverName', 'status'],
  fuel: ['date', 'vehicleName', 'liters', 'distance', 'expectedFuel', 'deviation', 'cost', 'severity', 'reason'],
  expenses: ['date', 'category', 'amount', 'description', 'vehicleId']
};

function quote(value) {
  const text = String(value ?? '').replaceAll('"', '""');
  const prefix = typeof value === 'string' && /^\s*[=+@-]/.test(text) ? "'" : '';
  return `"${prefix}${text}"`;
}

export function exportCsv(fleet, type) {
  const columns = fields[type];
  const records = type === 'fuel' ? fleet.fuelLogs : fleet[type];
  const rows = records.map(record => columns.map(key => quote(record[key])).join(','));
  const blob = new Blob(['\ufeff', [columns.join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `transitops_${type}_${Date.now()}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
