import { Button } from "./Button";

export function BookButton({ label = "Book a consultation" }: { label?: string }) {
  return (
    <Button href="/contact/#book" variant="plum">
      {label}
    </Button>
  );
}
