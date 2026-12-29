"use client";
import { useRef, useState } from "react";
import { Play, X } from "lucide-react";

/** A button that opens a video with its sound over the whole screen. Nothing is downloaded until it is pressed. */
export function WatchVideo({ title, src, small, captions, seconds }: { title: string; src: string; small: string; captions: string; seconds: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const show = () => { setOpen(true); dialog.current?.showModal(); };
  return (
    <>
      <button type="button" className="btn btn-sage" onClick={show}><Play size={18} aria-hidden="true" /> Watch the video <span className="watch-len">{seconds} sec</span></button>
      <dialog ref={dialog} className="watch" aria-label={`${title} video`} onClose={(e) => { e.currentTarget.querySelector("video")?.pause(); setOpen(false); }} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <button type="button" className="icon-btn" aria-label="Close the video" onClick={() => dialog.current?.close()}><X size={22} aria-hidden="true" /></button>
        {open && (
          <video controls autoPlay playsInline>
            <source src={small} type="video/mp4" media="(max-width: 899px)" />
            <source src={src} type="video/mp4" />
            <track kind="captions" src={captions} srcLang="en" label="English" default />
          </video>
        )}
      </dialog>
    </>
  );
}
