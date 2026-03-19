import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen, BookMarked, Moon, Sun, Sparkles, ArrowRight, Info
} from 'lucide-react';
import BookUploader from '@/components/BookUploader';
import { parseEpub } from '@/lib/epubParser';
import { parsePdf } from '@/lib/pdfParser';
import { analyzeText } from '@/lib/textProcessor';
import { useBookStore } from '@/lib/bookStore';

const DEMO_INFO = [
  { tier: 'high', label: '20+', desc: 'Words appearing 20+ times — core vocabulary' },
  { tier: 'medium', label: '10+', desc: 'Words appearing 10+ times — important terms' },
  { tier: 'low', label: '5+', desc: 'Words appearing 5+ times — notable vocabulary' },
];

const Index: React.FC = () => {
  const navigate = useNavigate();
  const { setBook, isDark, toggleDark, book, savedWords } = useBookStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const handleFile = useCallback(
    async (file: File) => {
      setIsLoading(true);
      setError(null);
      try {
        const ext = file.name.split('.').pop()?.toLowerCase();
        let parsed;

        if (ext === 'epub') {
          parsed = await parseEpub(file);
        } else if (ext === 'pdf') {
          parsed = await parsePdf(file);
        } else {
          throw new Error('Unsupported file format');
        }

        if (!parsed.fullText || parsed.chapters.length === 0) {
          throw new Error('Could not extract text from this file. Try a different book.');
        }

        const analysis = analyzeText(parsed.fullText);
        setBook(parsed, analysis);
        navigate('/reader');
      } catch (err: any) {
        setError(err?.message || 'Failed to process the book. Please try a different file.');
      } finally {
        setIsLoading(false);
      }
    },
    [setBook, navigate]
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/60 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-bold text-foreground text-lg leading-none">LexiRead</h1>
              <p className="text-xs text-muted-foreground">Smart vocabulary reader</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {savedWords.length > 0 && (
              <button
                onClick={() => navigate('/vocabulary')}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted hover:bg-accent text-sm font-medium text-foreground transition-colors"
              >
                <BookMarked className="w-4 h-4 text-primary" />
                {savedWords.length} saved
              </button>
            )}
            {book && (
              <button
                onClick={() => navigate('/reader')}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
              >
                <ArrowRight className="w-4 h-4" />
                Continue reading
              </button>
            )}
            <button
              onClick={toggleDark}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
            >
              {isDark ? <Sun className="w-5 h-5 text-foreground" /> : <Moon className="w-5 h-5 text-foreground" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-16">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-medium px-4 py-1.5 rounded-full mb-5">
            <Sparkles className="w-4 h-4" />
            Learn vocabulary through repetition
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight font-serif">
            Read smarter.<br />Learn faster.
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Upload any book in EPUB or PDF format. LexiRead highlights the most frequent words so you focus on what matters — learning vocabulary through context, not translation.
          </p>
        </div>

        {/* Uploader */}
        <BookUploader onFile={handleFile} isLoading={isLoading} />

        {/* Error */}
        {error && (
          <div className="mt-4 p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm flex items-start gap-2">
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Frequency Legend */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
          {DEMO_INFO.map(({ tier, label, desc }) => (
            <div
              key={tier}
              className="p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className={`freq-word freq-word-${tier} font-bold text-sm px-2 py-0.5 relative`}>
                  <span className={`freq-label freq-label-${tier}`}>{label}</span>
                  example
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div className="mt-14 text-center">
          <h3 className="text-lg font-semibold text-foreground mb-6">How it works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: '1', title: 'Upload your book', body: 'EPUB or PDF — your file is processed locally, nothing is sent to a server.' },
              { step: '2', title: 'Auto-analysis', body: 'LexiRead counts every word and groups them by frequency across the whole book.' },
              { step: '3', title: 'Read & learn', body: 'High-frequency words are highlighted inline. Tap any word to translate and save it.' },
            ].map(({ step, title, body }) => (
              <div key={step} className="text-left p-5 rounded-xl bg-card border border-border">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold mb-3">
                  {step}
                </div>
                <h4 className="font-semibold text-foreground mb-1 text-sm">{title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t border-border mt-20 py-6 text-center text-xs text-muted-foreground">
        LexiRead — Privacy-first. All processing happens in your browser.
      </footer>
    </div>
  );
};

export default Index;
