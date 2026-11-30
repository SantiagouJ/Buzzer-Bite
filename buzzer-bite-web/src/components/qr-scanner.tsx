"use client";

import jsQR from "jsqr";
import { useActionState, useEffect, useRef, useState } from "react";
import { claimByCode, type ClaimState } from "../app/restaurant/orders/scan/actions";

const initialState: ClaimState = { error: null };

export default function QrScanner() {
  const [state, action, pending] = useActionState(claimByCode, initialState);
  const [code, setCode] = useState("");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const lastScan = useRef("");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let frame = 0;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });

    function tick() {
      if (stopped) return;
      const video = videoRef.current;
      if (video && context && video.readyState >= video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const image = context.getImageData(0, 0, canvas.width, canvas.height);
        const result = jsQR(image.data, image.width, image.height, { inversionAttempts: "dontInvert" });
        const value = result?.data.trim();
        if (value && value !== lastScan.current) {
          lastScan.current = value;
          setCode(value);
          // Let React commit the input value before submitting the form.
          requestAnimationFrame(() => formRef.current?.requestSubmit());
        }
      }
      frame = requestAnimationFrame(tick);
    }

    // getUserMedia only exists on HTTPS or localhost.
    const request = navigator.mediaDevices?.getUserMedia
      ? navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false })
      : Promise.reject(new Error("Camera not supported"));

    request
      .then((media) => {
        if (stopped) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = media;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = media;
        void video.play().catch(() => undefined);
        frame = requestAnimationFrame(tick);
      })
      .catch(() => setCameraError("No se pudo abrir la cámara. Revisa el permiso o escribe el código."));

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  // After a failed claim, allow the same QR to be scanned again.
  useEffect(() => {
    if (state.error) lastScan.current = "";
  }, [state]);

  return (
    <div className="flex w-full flex-col items-start gap-[25px]">
      <div
        aria-label="Visor de cámara QR"
        className="relative flex h-[356px] w-full shrink-0 items-center justify-center overflow-hidden rounded-[18px] bg-[#1c211e]"
      >
        {cameraError ? (
          <p className="px-6 text-center text-[14px] leading-5 text-[#8e9892]">{cameraError}</p>
        ) : (
          <>
            <video ref={videoRef} muted playsInline className="absolute inset-0 size-full object-cover" />
            <span
              aria-hidden
              className="relative size-[200px] rounded-[18px] border-2 border-[#2ee07a] shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]"
            />
          </>
        )}
      </div>

      {state.error ? (
        <p role="alert" className="text-[13px] font-normal leading-[18px] text-[#ff8f8f]">
          {state.error}
        </p>
      ) : null}

      <form ref={formRef} action={action} className="flex w-full flex-col items-start gap-4">
        <div className="flex w-full flex-col items-start gap-2">
          <label
            htmlFor="verificationCode"
            className="text-[12px] font-medium leading-4 tracking-[0.35px] text-[#8e9892]"
          >
            CÓDIGO DE RESERVA
          </label>
          <input
            id="verificationCode"
            name="verificationCode"
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            placeholder="Ej. 3FA9C21B"
            required
            value={code}
            onChange={(event) => setCode(event.target.value)}
            className="w-full rounded-[18px] bg-[#1c211e] px-4 py-[14px] font-mono text-[16px] leading-[22px] text-[#f3f6f4] outline-none placeholder:text-[#828b85]"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="flex w-full cursor-pointer items-center justify-center rounded-full bg-[#f3f6f4] py-[15px] text-[16px] font-semibold leading-[22px] text-[#0b0d0c] disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Validando..." : "Validar código"}
        </button>
      </form>
    </div>
  );
}
