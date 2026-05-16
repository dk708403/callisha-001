import React, { useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle, Loader2, MessageSquare, AlertCircle, Globe, Plus, Link as LinkIcon } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { processKnowledgeFile, queryKnowledge, processKnowledgeUrl } from '../../actions/knowledge-actions';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

interface KnowledgeFile {
  id: string;
  file_name: string;
  file_type: string;
  status: 'pending' | 'extracting' | 'chunking' | 'embedding' | 'complete' | 'error';
  error_message?: string;
  created_at: string;
}

export function KnowledgeManager({ agentId }: { agentId: string }) {
  const [files, setFiles] = useState<KnowledgeFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [isUrlMode, setIsUrlMode] = useState(false);
  const [chatQuery, setChatQuery] = useState('');
  const [chatResponse, setChatResponse] = useState<any>(null);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    fetchFiles();
    
    // Subscribe to realtime updates
    const channel = supabase
      .channel('knowledge_status')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'knowledge_files',
        filter: `agent_id=eq.${agentId}`
      }, () => {
        fetchFiles();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [agentId]);

  const fetchFiles = async () => {
    const { data } = await supabase
      .from('knowledge_files')
      .select('*')
      .eq('agent_id', agentId)
      .order('created_at', { ascending: false });
    if (data) setFiles(data);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('File too large (Max 10MB)');
      return;
    }

    setUploading(true);
    try {
      const filePath = `${agentId}/${Date.now()}_${file.name}`;
      
      // 1. Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('knowledge_base')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Create database record
      const { data: record, error: dbError } = await supabase
        .from('knowledge_files')
        .insert({
          agent_id: agentId,
          file_name: file.name,
          file_path: filePath,
          file_size: file.size,
          file_type: file.type,
          status: 'pending'
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // 3. Trigger processing
      await processKnowledgeFile({
        fileId: record.id,
        agentId: agentId,
        filePath: filePath
      });

    } catch (error: any) {
      console.error('Upload failed:', error);
      alert('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleUrlSubmit = async () => {
    if (!urlInput.trim()) return;
    if (!urlInput.startsWith('http')) {
      alert('Please enter a valid URL starting with http:// or https://');
      return;
    }

    setUploading(true);
    try {
      // 1. Create database record for the URL
      const { data: record, error: dbError } = await supabase
        .from('knowledge_files')
        .insert({
          agent_id: agentId,
          file_name: urlInput,
          file_path: urlInput, // For URLs, we store the URL itself
          file_size: 0,
          file_type: 'url',
          status: 'pending'
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // 2. Trigger URL processing
      await processKnowledgeUrl({
        fileId: record.id,
        agentId: agentId,
        url: urlInput
      });

      setUrlInput('');
      setIsUrlMode(false);
    } catch (error: any) {
      console.error('URL processing failed:', error);
      alert('URL processing failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleChat = async () => {
    if (!chatQuery.trim()) return;
    setChatLoading(true);
    try {
      const response = await queryKnowledge({ agentId, question: chatQuery });
      setChatResponse(response);
    } catch (error) {
      console.error('Chat failed:', error);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="space-y-8 p-6 bg-slate-900/50 rounded-2xl border border-slate-800 backdrop-blur-xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Knowledge Base</h2>
        <p className="text-slate-400">Upload business documents to train your AI voice agent.</p>
      </div>

      {/* Selection Tabs */}
      <div className="flex gap-4 p-1 bg-slate-900 border border-slate-800 rounded-xl w-fit">
        <button 
          onClick={() => setIsUrlMode(false)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${!isUrlMode ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-white'}`}
        >
          <Upload className="w-4 h-4" /> Documents
        </button>
        <button 
          onClick={() => setIsUrlMode(true)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${isUrlMode ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-white'}`}
        >
          <Globe className="w-4 h-4" /> Website
        </button>
      </div>

      {/* Input Area */}
      {isUrlMode ? (
        <div className="space-y-4 p-8 bg-slate-900/30 border-2 border-dashed border-slate-800 rounded-xl animate-in fade-in zoom-in-95 duration-300">
           <div className="flex items-center gap-3 text-blue-400 mb-2">
              <LinkIcon className="w-5 h-5" />
              <h3 className="font-semibold text-white">Train from URL</h3>
           </div>
           <p className="text-sm text-slate-400 mb-4">Paste a website link (blog, FAQ, pricing page) and the AI will scrape its content.</p>
           <div className="flex gap-2">
              <input 
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/faq"
                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
              />
              <button 
                onClick={handleUrlSubmit}
                disabled={uploading}
                className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-lg font-bold transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Scrape Site'}
              </button>
           </div>
        </div>
      ) : (
        <div className="relative group">
          <label className={`
            flex flex-col items-center justify-center w-full h-40 
            border-2 border-dashed rounded-xl cursor-pointer
            transition-all duration-300
            ${uploading ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-900/30 border-slate-800 hover:border-blue-500/50 hover:bg-blue-500/5'}
          `}>
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              {uploading ? (
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
              ) : (
                <Upload className="w-10 h-10 text-slate-500 group-hover:text-blue-500 transition-colors mb-4" />
              )}
              <p className="mb-2 text-sm text-slate-300">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-slate-500">PDF, TXT (MAX. 10MB)</p>
            </div>
            <input 
              type="file" 
              className="hidden" 
              onChange={handleFileUpload} 
              disabled={uploading}
              accept=".pdf,.txt"
            />
          </label>
        </div>
      )}

      {/* File List */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider">Processed Files</h3>
        <div className="grid gap-3">
          {files.map(file => (
            <div key={file.id} className="flex items-center justify-between p-4 bg-slate-900 border border-slate-800 rounded-lg">
              <div className="flex items-center gap-3">
                {file.file_type === 'url' ? <Globe className="w-5 h-5 text-blue-400" /> : <FileText className="w-5 h-5 text-blue-400" />}
                <div className="max-w-[200px] sm:max-w-md">
                  <div className="text-sm font-medium text-white truncate">{file.file_name}</div>
                  <div className="text-xs text-slate-500 capitalize">{file.file_type === 'url' ? 'Website' : file.file_type.replace('application/', '')} • {new Date(file.created_at).toLocaleDateString()}</div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <StatusBadge status={file.status} />
                {file.status === 'error' && (
                  <div className="group relative">
                    <AlertCircle className="w-4 h-4 text-red-500 cursor-help" />
                    <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block w-48 p-2 bg-red-900 text-[10px] text-white rounded shadow-xl">
                      {file.error_message}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {files.length === 0 && (
            <div className="text-center py-8 text-slate-500 text-sm">No files uploaded yet.</div>
          )}
        </div>
      </div>

      {/* Test Chat Interface */}
      <div className="pt-8 border-t border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare className="w-5 h-5 text-blue-500" />
          <h3 className="text-lg font-semibold text-white">Knowledge Test Lab</h3>
        </div>
        
        <div className="space-y-4">
          <div className="flex gap-2">
            <input 
              type="text"
              value={chatQuery}
              onChange={(e) => setChatQuery(e.target.value)}
              placeholder="Ask a question about the uploaded knowledge..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              onKeyDown={(e) => e.key === 'Enter' && handleChat()}
            />
            <button 
              onClick={handleChat}
              disabled={chatLoading}
              className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              {chatLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Ask AI'}
            </button>
          </div>

          {chatResponse && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">AI Response</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  chatResponse.confidence > 0.8 ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'
                }`}>
                  Confidence: {Math.round(chatResponse.confidence * 100)}%
                </span>
              </div>
              <p className="text-white leading-relaxed">{chatResponse.answer}</p>
              
              {chatResponse.sources?.length > 0 && (
                <div className="pt-4 border-t border-slate-800">
                  <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider mb-2 block">Sources</span>
                  <div className="space-y-2">
                    {chatResponse.sources.map((source: any, i: number) => (
                      <div key={i} className="text-xs text-slate-400 bg-slate-950/50 p-2 rounded border border-slate-800/50 italic">
                        "{source.text.substring(0, 150)}..."
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: KnowledgeFile['status'] }) {
  const styles = {
    pending: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
    extracting: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    chunking: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
    embedding: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    complete: 'bg-green-500/10 text-green-500 border-green-500/20',
    error: 'bg-red-500/10 text-red-500 border-red-500/20',
  };

  const labels = {
    pending: 'Pending',
    extracting: 'Extracting Text',
    chunking: 'Chunking',
    embedding: 'Generating Vectors',
    complete: 'Knowledge Ready',
    error: 'Failed',
  };

  return (
    <div className={`px-2 py-1 rounded-full text-[10px] font-semibold border ${styles[status]}`}>
      <div className="flex items-center gap-1.5">
        {['extracting', 'chunking', 'embedding'].includes(status) && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
        {status === 'complete' && <CheckCircle className="w-2.5 h-2.5" />}
        {labels[status]}
      </div>
    </div>
  );
}
