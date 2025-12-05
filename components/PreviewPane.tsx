import React, { useState, useEffect, useRef } from 'react';
import { ViewMode } from '../types';
import { Code, Monitor, Smartphone, Tablet, Download, Copy, ExternalLink, Check, Network } from 'lucide-react';

interface PreviewPaneProps {
  code: string;
  language?: string;
  mode: ViewMode;
  setMode: (mode: ViewMode) => void;
}

export const PreviewPane: React.FC<PreviewPaneProps> = ({ code, language = 'html', mode, setMode }) => {
  const [deviceWidth, setDeviceWidth] = useState<'100%' | '768px' | '375px'>('100%');
  const [isCopied, setIsCopied] = useState(false);
  const mermaidRef = useRef<HTMLDivElement>(null);

  // Re-render mermaid diagrams when code changes
  useEffect(() => {
    if (mode === ViewMode.PREVIEW && language === 'mermaid' && (window as any).mermaid) {
      (window as any).mermaid.contentLoaded();
    }
  }, [code, mode, language]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'design.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleOpenNewTab = () => {
    const newWindow = window.open();
    if (newWindow) {
      newWindow.document.write(code);
      newWindow.document.close();
    }
  };

  const isHtml = language === 'html';
  const isMermaid = language === 'mermaid';

  return (
    <div className="flex flex-col h-full bg-gray-900 border-l border-gray-800">
      {/* Toolbar */}
      <div className="h-14 border-b border-gray-800 flex items-center justify-between px-4 bg-gray-900 shrink-0">
        
        {/* Left Side: View Toggles */}
        <div className="flex items-center gap-1 bg-gray-800 p-1 rounded-lg">
           <button
            onClick={() => setMode(ViewMode.PREVIEW)}
            disabled={!isHtml && !isMermaid}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              mode === ViewMode.PREVIEW 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed'
            }`}
          >
            {isMermaid ? <Network size={14} /> : <Monitor size={14} />}
            {isMermaid ? 'مخطط' : 'معاينة'}
          </button>
          <button
            onClick={() => setMode(ViewMode.CODE)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              mode === ViewMode.CODE ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Code size={14} /> كود
          </button>
        </div>

        {/* Center: Device Toggles (Only visible in HTML Preview) */}
        {mode === ViewMode.PREVIEW && isHtml && (
          <div className="hidden md:flex items-center gap-1 bg-gray-800 rounded-lg p-1">
            <button 
              onClick={() => setDeviceWidth('375px')}
              className={`p-1.5 rounded transition-colors ${deviceWidth === '375px' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
              title="جوال"
            >
              <Smartphone size={16} />
            </button>
            <button 
              onClick={() => setDeviceWidth('768px')}
              className={`p-1.5 rounded transition-colors ${deviceWidth === '768px' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
              title="تابلت"
            >
              <Tablet size={16} />
            </button>
            <button 
              onClick={() => setDeviceWidth('100%')}
              className={`p-1.5 rounded transition-colors ${deviceWidth === '100%' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
              title="سطح المكتب"
            >
              <Monitor size={16} />
            </button>
          </div>
        )}
        
        {/* Center: Language Badge (Visible in Code Mode) */}
        {mode === ViewMode.CODE && (
            <div className="hidden md:flex items-center px-3 py-1 bg-gray-800 rounded-full text-xs text-indigo-300 font-mono">
                {language.toUpperCase()}
            </div>
        )}

        {/* Right Side: Actions */}
        <div className="flex items-center gap-2">
          {code && (
            <>
              <button 
                onClick={handleCopy}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                title="نسخ الكود"
              >
                {isCopied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
              </button>
              {isHtml && (
                <>
                  <button 
                    onClick={handleDownload}
                    className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                    title="تحميل HTML"
                  >
                    <Download size={18} />
                  </button>
                  <button 
                    onClick={handleOpenNewTab}
                    className="hidden md:block p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                    title="فتح في نافذة جديدة"
                  >
                    <ExternalLink size={18} />
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 bg-gray-950/50 relative overflow-hidden flex justify-center py-6">
        {mode === ViewMode.PREVIEW ? (
          code ? (
            isMermaid ? (
                // Mermaid Preview
                <div className="w-full h-full overflow-auto p-8 bg-white flex items-center justify-center">
                    <div className="mermaid text-center" ref={mermaidRef}>
                        {code}
                    </div>
                </div>
            ) : (
                // HTML Preview
                <div 
                  className="transition-all duration-500 ease-in-out bg-white shadow-2xl overflow-hidden ring-1 ring-gray-800"
                  style={{ 
                    width: deviceWidth, 
                    height: '100%',
                    borderRadius: deviceWidth === '100%' ? '0' : '16px'
                  }}
                >
                  <iframe 
                    srcDoc={code}
                    title="Preview"
                    className="w-full h-full border-0 bg-white"
                    sandbox="allow-scripts allow-modals"
                  />
                </div>
            )
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-4">
              <Monitor size={48} className="opacity-20" />
              <p>بانتظار إنشاء التصميم...</p>
            </div>
          )
        ) : (
            // Code View
          <div className="w-full h-full overflow-auto p-4 custom-scrollbar">
            <pre className="font-mono text-sm text-gray-300 bg-gray-900 p-6 rounded-xl border border-gray-800 whitespace-pre-wrap shadow-inner leading-relaxed selection:bg-indigo-500/30">
              {code || '<!-- Code will appear here -->'}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};