import { cn } from "@/lib/utils";

const palette = [
  "bg-gradient-to-br from-indigo-500 to-indigo-600",
  "bg-gradient-to-br from-emerald-500 to-emerald-600",
  "bg-gradient-to-br from-rose-500 to-rose-600",
  "bg-gradient-to-br from-amber-500 to-amber-600",
  "bg-gradient-to-br from-sky-500 to-sky-600",
  "bg-gradient-to-br from-violet-500 to-violet-600",
  "bg-gradient-to-br from-teal-500 to-teal-600",
  "bg-gradient-to-br from-fuchsia-500 to-fuchsia-600",
  "bg-gradient-to-br from-orange-500 to-orange-600",
  "bg-gradient-to-br from-cyan-500 to-cyan-600",
];

function hash(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return Math.abs(h);
}

interface InitialsAvatarProps {
  name: string;
  className?: string;
  size?: "sm" | "md";
}

export const InitialsAvatar = ({ name, className, size = "sm" }: InitialsAvatarProps) => {
  const initials = name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
  const color = palette[hash(name) % palette.length];
  const sizeCls = size === "md" ? "w-10 h-10 text-sm" : "w-8 h-8 text-xs";
  return (
    <div
      className={cn(
        "rounded-lg text-white grid place-items-center font-semibold shadow-sm",
        color,
        sizeCls,
        className,
      )}
    >
      {initials}
    </div>
  );
};
