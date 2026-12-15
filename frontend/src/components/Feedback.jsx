import { useRef, useState } from 'react';
import { MessageSquareText, X } from 'lucide-react';

export default function Feedback() {
  const dialog = useRef(null);
  const field = useRef(null);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText('TransitOPS demo · ' + window.location.pathname + '\n' + message.trim());
      setStatus('Copied. Paste it into the conversation where you got the demo link.');
    } catch {
      field.current.select();
      setStatus('Copy the selected text, then share it with the person who sent you this link.');
    }
  }

  return <>
    <button onClick={() => { setStatus(''); dialog.current.showModal(); }} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-teal-800 transition hover:bg-teal-50">
      <MessageSquareText className="size-3.5" />Feedback
    </button>
    <dialog ref={dialog} aria-labelledby="feedback-title" className="animate-modal m-auto w-[min(92vw,440px)] rounded-3xl border border-slate-200 p-6 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 id="feedback-title" className="text-lg font-extrabold tracking-tight">Review TransitOPS</h2>
        <button aria-label="Close feedback" className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" onClick={() => dialog.current.close()}><X className="size-5" /></button>
      </div>
      <p className="my-3 text-sm leading-6 text-slate-600">Copy your note and send it back to the person who shared this demo. Nothing is sent automatically. Leave out personal details.</p>
      <label className="text-xs font-bold uppercase tracking-wider text-slate-700">What worked? What got in your way?
        <textarea rows={5} maxLength={1000} ref={field} value={message} onChange={event => { setMessage(event.target.value); setStatus(''); }} className="field mt-2 font-normal" />
      </label>
      <button disabled={!message.trim()} onClick={copy} className="primary mt-4 w-full">Copy feedback</button>
      <p role="status" className="mt-2 text-xs font-semibold text-teal-800">{status}</p>
    </dialog>
  </>;
}
