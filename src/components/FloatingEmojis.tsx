import { useEffect, useState } from "react";

interface FloatingEmoji {
  id: number;
  emoji: string;
  left: number;
  top: number;
  delay: number;
  duration: number;
  size: number;
}

const emojis = ["🔐", "🎭", "✨", "🌟", "💫", "🔮", "🎪", "🎨", "🌈", "⚡", "🔥", "💎", "🎯", "🚀", "🎮", "🎲"];

export const FloatingEmojis = () => {
  const [floatingEmojis, setFloatingEmojis] = useState<FloatingEmoji[]>([]);

  useEffect(() => {
    const generated: FloatingEmoji[] = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 4 + Math.random() * 4,
      size: 1.5 + Math.random() * 2,
    }));
    setFloatingEmojis(generated);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {floatingEmojis.map((item) => (
        <div
          key={item.id}
          className="absolute opacity-20 hover:opacity-40 transition-opacity"
          style={{
            left: `${item.left}%`,
            top: `${item.top}%`,
            fontSize: `${item.size}rem`,
            animation: `float ${item.duration}s ease-in-out infinite`,
            animationDelay: `${item.delay}s`,
          }}
        >
          {item.emoji}
        </div>
      ))}
    </div>
  );
};
