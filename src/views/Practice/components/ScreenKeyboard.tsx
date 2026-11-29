import type { ScriptSupport } from '../../../utils/scripts';

/**
 * An on-screen keyboard for a script, for computers without that keyboard layout installed. It
 * only reports what was pressed; the text box decides what to do with it. The keys keep the
 * focus in the text box, so typing on the real keyboard carries on where it left off.
 */
export function ScreenKeyboard({
  script,
  disabled,
  onKey,
  onBackspace,
}: {
  script: ScriptSupport;
  disabled: boolean;
  onKey: (key: string) => void;
  onBackspace: () => void;
}) {
  const keyClass =
    'flex h-11 min-w-0 flex-1 items-center justify-center rounded-lg border border-neutral-300 bg-white text-xl text-neutral-900 select-none hover:bg-neutral-50 active:bg-neutral-100 disabled:opacity-50';
  // Pressing a key must not take the focus away from the text box.
  const keepFocus = (event: React.MouseEvent) => event.preventDefault();

  const key = (character: string) => (
    <button
      key={character}
      type="button"
      disabled={disabled}
      onMouseDown={keepFocus}
      onClick={() => onKey(character)}
      className={keyClass}
    >
      {character}
    </button>
  );

  return (
    <div
      role="group"
      aria-label={`${script.name} keyboard`}
      dir="ltr"
      className="mt-3 space-y-1.5 rounded-2xl border border-neutral-200 bg-neutral-100 p-2"
    >
      {script.keyboard.map((row, index) => (
        <div key={index} className="flex gap-1.5 px-1">
          {row.map(key)}
        </div>
      ))}
      <div className="flex gap-1.5 px-1">
        {(script.extraKeys ?? []).map(key)}
        <button
          type="button"
          disabled={disabled}
          onMouseDown={keepFocus}
          onClick={() => onKey(' ')}
          aria-label="Space"
          className={`${keyClass} flex-[4] text-sm text-neutral-500`}
        >
          space
        </button>
        <button
          type="button"
          disabled={disabled}
          onMouseDown={keepFocus}
          onClick={onBackspace}
          aria-label="Backspace"
          className={`${keyClass} flex-[2] text-base`}
        >
          ⌫
        </button>
      </div>
    </div>
  );
}
