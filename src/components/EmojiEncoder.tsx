import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Copy, Check, Sparkles, Wand2, ArrowLeftRight, Info } from "lucide-react";
import { toast } from "sonner";
import { validateEncodeInput, validateDecodeInput } from "@/lib/inputValidation";

// Carrier emojis to choose from
const CARRIER_EMOJIS = ["🔐", "🎭", "✨", "🌟", "💫", "🔮", "🎪", "🎨", "🌈", "⚡", "🔥", "💎", "🎯", "🚀", "🎮", "🎲", "💜", "🦋", "🌸", "🍀", "😊", "🤖", "👻", "🎃"];

/**
 * Converts a byte (0-255) to a Unicode Variation Selector character
 * Variation selectors:
 * - VS1-VS16: U+FE00 to U+FE0F (for bytes 0-15)
 * - VS17-VS256: U+E0100 to U+E01EF (for bytes 16-255)
 */
const byteToVariationSelector = (byte: number): string => {
  if (byte < 16) {
    return String.fromCodePoint(0xFE00 + byte);
  } else {
    return String.fromCodePoint(0xE0100 + (byte - 16));
  }
};

/**
 * Converts a Unicode Variation Selector back to a byte
 */
const variationSelectorToByte = (codePoint: number): number | null => {
  if (codePoint >= 0xFE00 && codePoint <= 0xFE0F) {
    return codePoint - 0xFE00;
  } else if (codePoint >= 0xE0100 && codePoint <= 0xE01EF) {
    return codePoint - 0xE0100 + 16;
  }
  return null;
};

/**
 * Encodes a string message into a single emoji using variation selectors
 * Based on Paul Butler's technique: https://paulbutler.org/2025/smuggling-arbitrary-data-through-an-emoji/
 */
const encodeMessage = (baseEmoji: string, message: string): string => {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(message);
  
  let result = baseEmoji;
  for (const byte of bytes) {
    result += byteToVariationSelector(byte);
  }
  
  return result;
};

/**
 * Decodes a message hidden in an emoji using variation selectors
 */
const decodeMessage = (encodedEmoji: string): string => {
  const bytes: number[] = [];
  let foundFirstVS = false;
  
  // Iterate through all code points in the string
  for (const char of encodedEmoji) {
    const codePoint = char.codePointAt(0);
    if (codePoint === undefined) continue;
    
    const byte = variationSelectorToByte(codePoint);
    
    if (byte !== null) {
      foundFirstVS = true;
      bytes.push(byte);
    } else if (foundFirstVS) {
      // Stop when we hit a non-variation selector after having found some
      break;
    }
    // Skip non-variation selectors until we find the first one (this skips the base emoji)
  }
  
  if (bytes.length === 0) {
    return "";
  }
  
  const decoder = new TextDecoder();
  return decoder.decode(new Uint8Array(bytes));
};

export const EmojiEncoder = () => {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [displayEmoji, setDisplayEmoji] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState("🔐");
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);

  const handleProcess = useCallback(() => {
    setIsProcessing(true);
    setInputError(null);

    setTimeout(() => {
      if (mode === "encode") {
        const validation = validateEncodeInput(input);
        if (!validation.success) {
          setInputError(validation.error || "Invalid input");
          toast.error(validation.error || "Invalid input");
          setIsProcessing(false);
          return;
        }
        const encoded = encodeMessage(selectedEmoji, validation.data!);
        setOutput(encoded);
        setDisplayEmoji(selectedEmoji);
        toast.success("Secret hidden in emoji! 🔐");
      } else {
        const validation = validateDecodeInput(input);
        if (!validation.success) {
          setInputError(validation.error || "Invalid input");
          toast.error(validation.error || "Invalid input");
          setIsProcessing(false);
          return;
        }
        const decoded = decodeMessage(validation.data!);
        if (decoded) {
          setOutput(decoded);
          toast.success("Secret revealed! 🔓");
        } else {
          setOutput("No hidden data found in this emoji!");
          toast.error("No hidden data found");
        }
        setDisplayEmoji("");
      }
      setIsProcessing(false);
    }, 500);
  }, [mode, input, selectedEmoji]);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  }, [output]);

  const toggleMode = useCallback(() => {
    setMode((prev) => (prev === "encode" ? "decode" : "encode"));
    setInput("");
    setOutput("");
    setDisplayEmoji("");
    setInputError(null);
  }, []);

  const handleInputChange = useCallback((value: string) => {
    setInput(value);
    setInputError(null);
  }, []);

  // Calculate data info
  const getDataInfo = () => {
    if (!input) return "";
    const bytes = new TextEncoder().encode(input).length;
    return `${bytes} bytes encoded`;
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8 animate-slide-up">
      {/* Mode Toggle */}
      <div className="flex justify-center">
        <button
          onClick={toggleMode}
          className="group relative flex items-center gap-4 px-8 py-4 rounded-2xl glass-card border-2 border-neon-purple/50 hover:border-neon-purple transition-all duration-500 hover:scale-105"
        >
          <span
            className={`text-lg font-mono font-bold tracking-wider transition-all duration-300 ${
              mode === "encode" ? "neon-text-cyan" : "text-muted-foreground"
            }`}
          >
            ENCODE
          </span>
          <ArrowLeftRight className="w-6 h-6 text-neon-purple group-hover:rotate-180 transition-transform duration-500" />
          <span
            className={`text-lg font-mono font-bold tracking-wider transition-all duration-300 ${
              mode === "decode" ? "neon-text-pink" : "text-muted-foreground"
            }`}
          >
            DECODE
          </span>

          {/* Sliding indicator */}
          <div
            className={`absolute bottom-1 h-1 w-20 rounded-full transition-all duration-500 ${
              mode === "encode"
                ? "left-6 bg-neon-cyan shadow-[0_0_10px_hsl(180_100%_50%/0.8)]"
                : "left-[calc(100%-6rem)] bg-neon-pink shadow-[0_0_10px_hsl(320_100%_60%/0.8)]"
            }`}
          />
        </button>
      </div>

      {/* Emoji Selector (Encode Mode Only) */}
      {mode === "encode" && (
        <div className="space-y-3 animate-scale-in">
          <label className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-muted-foreground">
            <Sparkles className="w-4 h-4" />
            Choose Your Carrier Emoji
          </label>
          <div className="flex flex-wrap justify-center gap-2 p-4 rounded-2xl glass-card border border-border/50">
            {CARRIER_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => setSelectedEmoji(emoji)}
                className={`text-3xl p-2 rounded-xl transition-all duration-300 hover:scale-125 ${
                  selectedEmoji === emoji
                    ? "bg-neon-cyan/20 shadow-[0_0_20px_hsl(180_100%_50%/0.4)] scale-110"
                    : "hover:bg-muted/30"
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-muted-foreground">
            <Wand2 className="w-4 h-4" />
            {mode === "encode" ? "Your Secret Message" : "Paste Emoji With Hidden Data"}
          </label>
          {mode === "encode" && input && (
            <span className="text-xs font-mono text-neon-yellow">{getDataInfo()}</span>
          )}
        </div>
        <div className="relative group">
          <textarea
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder={
              mode === "encode"
                ? "Type your secret message here..."
                : "Paste the emoji containing hidden data here... 🔐"
            }
            maxLength={mode === "encode" ? 10000 : 1000}
            className={`w-full h-40 p-6 rounded-2xl glass-card border-2 transition-all duration-300 resize-none text-lg focus:outline-none placeholder:text-muted-foreground/50 font-mono ${
              inputError
                ? "border-destructive/50 focus:border-destructive focus:shadow-[0_0_30px_hsl(0_84%_60%/0.3)]"
                : mode === "encode"
                ? "border-neon-cyan/30 focus:border-neon-cyan focus:shadow-[0_0_30px_hsl(180_100%_50%/0.3)]"
                : "border-neon-pink/30 focus:border-neon-pink focus:shadow-[0_0_30px_hsl(320_100%_60%/0.3)]"
            }`}
          />
          {inputError && (
            <p className="absolute -bottom-6 left-0 text-xs text-destructive font-mono">
              {inputError}
            </p>
          )}
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-neon-cyan/20 via-neon-purple/20 to-neon-pink/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 blur-xl" />
        </div>
      </div>

      {/* Process Button */}
      <div className="flex justify-center">
        <Button
          onClick={handleProcess}
          disabled={!input.trim() || isProcessing}
          variant={mode === "encode" ? "neon" : "neon-pink"}
          size="lg"
          className="min-w-[200px]"
        >
          {isProcessing ? (
            <span className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 animate-spin" />
              Processing...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              {mode === "encode" ? "Hide Secret" : "Reveal Secret"}
            </span>
          )}
        </Button>
      </div>

      {/* Output Area */}
      {output && (
        <div className="space-y-3 animate-scale-in">
          <label className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-muted-foreground">
            <Sparkles className="w-4 h-4" />
            {mode === "encode" ? "Your Secret Emoji" : "Hidden Message"}
          </label>
          <div className="relative group">
            <div
              className={`w-full min-h-[120px] p-6 rounded-2xl glass-card border-2 text-lg break-all flex items-center justify-center ${
                mode === "encode"
                  ? "border-neon-pink/50 shadow-[0_0_20px_hsl(320_100%_60%/0.2)]"
                  : "border-neon-cyan/50 shadow-[0_0_20px_hsl(180_100%_50%/0.2)]"
              }`}
            >
              {mode === "encode" ? (
                <div className="text-center space-y-4">
                  <span className="text-7xl md:text-8xl block animate-bounce-gentle">
                    {displayEmoji}
                  </span>
                  <p className="text-sm text-muted-foreground font-mono">
                    This emoji contains your hidden message!
                    <br />
                    <span className="text-neon-yellow text-xs">
                      Copy it - invisible variation selectors carry the data
                    </span>
                  </p>
                </div>
              ) : (
                <span className="font-mono text-xl neon-text-cyan">{output}</span>
              )}
            </div>
            <Button
              onClick={handleCopy}
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 hover:bg-neon-yellow/20 hover:text-neon-yellow transition-all duration-300"
            >
              {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            </Button>
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-neon-pink/20 via-neon-purple/20 to-neon-cyan/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 blur-xl" />
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="glass-card border border-border/50 rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-neon-yellow mt-0.5 flex-shrink-0" />
          <div className="space-y-2">
            <h3 className="font-mono text-sm uppercase tracking-widest text-neon-yellow">
              How It Works
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              This encoder uses <span className="text-neon-cyan">Unicode Variation Selectors</span> (VS1-VS256) 
              to hide data. Each byte of your message is converted to an invisible variation selector character 
              attached to the emoji. When copied, the emoji carries these hidden characters with it.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
