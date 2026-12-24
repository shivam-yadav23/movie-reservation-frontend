export type Variant = "primary" | "secondary" | "danger" | "quiet";

const variants: Record<Variant, string> = {
  primary: "bg-plum text-white hover:bg-plum-dark",
  secondary: "border border-[#b9adb6] bg-white text-ink hover:border-plum hover:text-plum",
  danger: "bg-bad text-white hover:bg-[#8a1b15]",
  quiet: "text-plum hover:bg-plum/10",
};

export function buttonClass(variant: Variant = "primary", small = false) {
  return `inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${
    small ? "min-h-9 px-3 text-sm" : "min-h-11 px-5"
  } ${variants[variant]}`;
}
