import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Mic, Trash2, Send, AlertCircle } from 'lucide-react';

interface VoiceRecorderProps {
  onSendAudio: (blob: Blob, durationSeconds: number) => void;
  onCancel: () => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onSendAudio,
  onCancel,
}) => {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startRecording = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        let options = {};
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          options = { mimeType: 'audio/webm;codecs=opus' };
        } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
          options = { mimeType: 'audio/mp4' };
        }

        const mediaRecorder = new MediaRecorder(stream, options);
        mediaRecorderRef.current = mediaRecorder;
        chunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            chunksRef.current.push(e.data);
          }
        };

        mediaRecorder.onstop = () => {
          if (chunksRef.current.length > 0) {
            const mimeType = mediaRecorder.mimeType || 'audio/webm';
            const audioBlob = new Blob(chunksRef.current, { type: mimeType });
            const duration = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
            onSendAudio(audioBlob, duration);
          }
          if (stream) {
            stream.getTracks().forEach(track => track.stop());
          }
        };

        mediaRecorder.start(100);
        setRecording(true);
        startTimeRef.current = Date.now();

        timerRef.current = setInterval(() => {
          setSeconds(s => s + 1);
        }, 1000);
      } catch (err: any) {
        console.error('Audio capture error:', err);
        setError('Microphone access was denied or is not available.');
      }
    };

    startRecording();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleStopAndSend = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleCancelRecording = () => {
    chunksRef.current = [];
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    onCancel();
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s.toString().padStart(2, '0')}`;
  };

  if (error) {
    return (
      <div 
        id="voice-recorder-error" 
        className="w-full flex items-center justify-between p-3 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs"
      >
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <span>{error}</span>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="px-2.5 py-1 rounded-lg bg-red-900/60 hover:bg-red-900 text-red-200 text-xs"
        >
          Dismiss
        </button>
      </div>
    );
  }

  return (
    <motion.div
      id="voice-recorder-bar"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="w-full flex items-center justify-between p-2.5 rounded-xl bg-zinc-900 border border-zinc-700/60 shadow-lg"
    >
      {/* Delete / Cancel button */}
      <button
        id="cancel-voice-record-btn"
        type="button"
        onClick={handleCancelRecording}
        className="p-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-950/40 transition-colors cursor-pointer"
        title="Discard voice message"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      {/* Recording indicator & timer */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
          </span>
          <Mic className="w-4 h-4 text-red-400" />
        </div>

        {/* Audio Wave Visualizer Simulation */}
        <div className="flex items-center gap-0.5 h-5 px-2">
          {[40, 70, 30, 90, 50, 80, 20, 60, 95, 45, 75, 35].map((h, i) => (
            <motion.div
              key={i}
              animate={{
                height: [
                  `${Math.max(4, h * 0.2)}px`,
                  `${Math.max(4, h * 0.9)}px`,
                  `${Math.max(4, h * 0.4)}px`,
                ],
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: i * 0.05,
                ease: 'easeInOut',
              }}
              className="w-0.5 bg-amber-400/80 rounded-full"
            />
          ))}
        </div>

        <span className="text-xs font-mono font-medium text-zinc-200">
          {formatDuration(seconds)}
        </span>
      </div>

      {/* Send voice button */}
      <button
        id="send-voice-record-btn"
        type="button"
        onClick={handleStopAndSend}
        className="p-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 transition-colors cursor-pointer shadow-md"
        title="Send voice message"
      >
        <Send className="w-4 h-4" />
      </button>
    </motion.div>
  );
};
