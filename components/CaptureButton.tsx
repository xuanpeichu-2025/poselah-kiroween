interface Props {
  onCapture: () => void;
  spooky?: boolean;
}

export default function CaptureButton({ onCapture, spooky }: Props) {
  return (
    <button
      type="button"
      aria-label="Take photo"
      onClick={onCapture}
      className={`h-14 w-14 rounded-full border-4 ${
        spooky ? "border-zinc-300 bg-zinc-900" : "border-white bg-white/40"
      }`}
    />
  );
}
