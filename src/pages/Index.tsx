import { FloatingEmojis } from "@/components/FloatingEmojis";
import { EmojiEncoder } from "@/components/EmojiEncoder";
import { Helmet } from "react-helmet";

const Index = () => {
  return (
    <>
      <Helmet>
        <title>Emoji Encoder | Hide Secrets in Emojis</title>
        <meta
          name="description"
          content="Transform your secret messages into emoji codes. Encode and decode text using our fun, interactive emoji cipher tool."
        />
      </Helmet>

      <div className="min-h-screen gradient-bg relative overflow-hidden">
        <FloatingEmojis />

        {/* Main Content */}
        <main className="relative z-10 container mx-auto px-4 py-12 md:py-20">
          {/* Hero Section */}
          <header className="text-center mb-12 md:mb-16 space-y-6">
            {/* Animated Logo */}
            <div className="relative inline-block">
              <div className="text-7xl md:text-8xl mb-4 animate-bounce-gentle">
                🔐
              </div>
              <div className="absolute -top-2 -right-2 text-2xl animate-float" style={{ animationDelay: "0.5s" }}>
                ✨
              </div>
              <div className="absolute -bottom-1 -left-3 text-xl animate-float" style={{ animationDelay: "1s" }}>
                💫
              </div>
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight font-mono">
              <span className="text-gradient">EMOJI</span>
              <br />
              <span className="neon-text-cyan">ENCODER</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed font-mono">
              Hide your <span className="neon-text-pink">secret messages</span> inside
              <span className="neon-text-yellow"> a single emoji</span>.
              <br className="hidden md:block" />
              Invisible. Undetectable. 🎭
            </p>

            {/* Decorative line */}
            <div className="flex items-center justify-center gap-4 pt-4">
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-neon-cyan to-transparent" />
              <span className="text-2xl">⚡</span>
              <div className="h-px w-16 bg-gradient-to-r from-transparent via-neon-pink to-transparent" />
            </div>
          </header>

          {/* Encoder Component */}
          <EmojiEncoder />

          {/* Footer */}
          <footer className="text-center mt-16 md:mt-24 pb-8">
            <p className="text-sm text-muted-foreground/60 font-mono flex items-center justify-center gap-2">
              Made by Taha Muhammad Shafiq |
              <a
                href="https://discord.com/users/522489181671260161"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center hover:text-neon-cyan transition-colors"
              >
                <span className="text-blue-500 hover:text-blue-400 transition-colors">Discord</span>
              </a>
            </p>
          </footer>
        </main>

        {/* Ambient glow effects */}
        <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-neon-cyan/5 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-neon-pink/5 rounded-full blur-3xl pointer-events-none animate-pulse" style={{ animationDelay: "1s" }} />
      </div>
    </>
  );
};

export default Index;
