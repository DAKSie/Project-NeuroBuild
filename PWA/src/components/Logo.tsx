/** The supplied art is light, so it sits on a dark tile instead of being recolored. */
export function Logo() {
  return (
    <span className="block rounded-card bg-ink p-4">
      <img src="./logo.svg" alt="GabAi logo" width="192" height="144" className="block h-36 w-48" />
    </span>
  );
}
