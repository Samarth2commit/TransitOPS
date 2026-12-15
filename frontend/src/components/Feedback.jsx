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
    <button onClick={() => { setStatus(''); dialog.current.showModal(); }} className="flex items-center gap-1.5 text-xs font-bold text-teal-800 hover:underline">
      <MessageSquareText className="size-4" />Feedback
    </button>
    <dialog ref={dialog} aria-labelledby="feedback-title" className="m-auto w-[min(92vw,440px)] rounded-2xl p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/50">
      <div className="flex items-center justify-between">
        <h2 id="feedback-title" className="text-xl font-bold">Review TransitOPS</h2>
        <button aria-label="Close feedback" onClick={() => dialog.current.close()}><X className="size-5" /></button>
      </div>
      <p className="my-3 leading-6 text-slate-600">Copy your note and send it back to the person who shared this demo. Nothing is sent automatically. Leave out personal details.</p>
      <label className="font-semibold">What worked? What got in your way?
        <textarea rows={5} maxLength={1000} ref={field} value={message} onChange={event => { setMessage(event.target.value); setStatus(''); }} className="mt-2 w-full rounded-xl border border-slate-300 p-3 font-normal" />
      </label>
      <button disabled={!message.trim()} onClick={copy} className="mt-4 rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white disabled:opacity-50">Copy feedback</button>
      <p role="status" className="mt-2 text-sm text-teal-800">{status}</p>
    </dialog>
  </>;
}
