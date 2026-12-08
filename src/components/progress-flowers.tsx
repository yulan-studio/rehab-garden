import Image from "next/image";

export default function ProgressFlowers({ completed }: { completed: number }) {
  const state = Math.max(0, Math.min(3, completed));
  return <Image src={`/rehab-garden-flowers-${state}.png`} alt={`${state} 项康复练习完成的花园进度`} width={720} height={480} />;
}
