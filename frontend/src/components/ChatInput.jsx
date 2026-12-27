
import {
  Code2,
  FileText,
  Globe,
  ImageIcon,
  MessageSquare,
  Mic,
  MicOff,
  Paperclip,
  Presentation,
  Send,
  X,
  Zap,
  Menu,
  Check,
} from "lucide-react";
import { LoaderCircle } from "lucide-react";

import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import sendMessage from "../features/sendMessage";
import { createConversation } from "../features/createConversation.js";
import { updateConversation } from "../features/updateConversation.js";

import {
  addMessage,
  setArtifacts,
  setIsLoading,
  setMessages,
} from "../redux/messageSlice";

import {
  addConversation,
  setConvTitle,
  setSelectedConversation,
} from "../redux/conversationSlice";

function ChatInput() {
  const [value, setValue] = useState("");
  const [selectedAgent, setSelectedAgent] = useState("Auto");
  const [selectedFile, setSelectedFile] = useState(null);
  const [listening, setListening] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [showModels, setShowModels] = useState(false);

  const { selectedConversation } = useSelector(
    (state) => state.conversation
  );

  const { isLoading } = useSelector(
    (state) => state.message
  );

  const dispatch = useDispatch();

  const recognitionRef = useRef(null);
  const speechBaseRef = useRef("");
  const fileRef = useRef(null);

  const agents = [
    {
      id: "auto",
      icon: Zap,
      label: "Auto",
      desc: "Automatically choose the best agent",
    },
    {
      id: "chat",
      icon: MessageSquare,
      label: "Chat",
      desc: "General conversations",
    },
    {
      id: "coding",
      icon: Code2,
      label: "Coding",
      desc: "Code and programming",
    },
    {
      id: "pdf",
      icon: FileText,
      label: "PDF",
      desc: "Create and analyze PDFs",
    },
    {
      id: "ppt",
      icon: Presentation,
      label: "PPT",
      desc: "Create presentations",
    },
    {
      id: "vision",
      icon: ImageIcon,
      label: "Vision",
      desc: "Understand images",
    },
    {
      id: "search",
      icon: Globe,
      label: "Search",
      desc: "Search the web",
    },
  ];

  // Image preview
  useEffect(() => {
    if (!selectedFile?.type.startsWith("image/")) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  // Speech recognition
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }

      const newValue =
        `${speechBaseRef.current}${transcript}`.trimStart();

      setValue(newValue);

      if (newValue.trim()) {
        setShowModels(false);
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, []);

  const toggleMic = () => {
    const recognition = recognitionRef.current;

    if (!recognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (listening) {
      recognition.stop();
      setListening(false);
      return;
    }

    try {
      speechBaseRef.current = value.trim()
        ? `${value.trim()} `
        : "";

      recognition.start();
      setListening(true);
    } catch (error) {
      console.error("Microphone error:", error);
      setListening(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      setSelectedFile(file);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const handleSendMessage = async () => {
    const prompt = value.trim();

    if ((!prompt && !selectedFile) || isLoading) return;

    dispatch(setIsLoading(true));

    try {
      let conversation = selectedConversation;

      if (!conversation) {
        dispatch(setMessages([]));

        const conv = await createConversation();

        if (!conv?._id) {
          throw new Error("Failed to create conversation.");
        }

        dispatch(setSelectedConversation(conv));
        dispatch(addConversation(conv));

        conversation = conv;
      }

      if (conversation.title === "New Chat" && prompt) {
        const title = prompt.slice(0, 40);

        await updateConversation({
          id: conversation._id,
          title,
        });

        dispatch(
          setConvTitle({
            conversationId: conversation._id,
            title,
          })
        );
      }

      const formData = new FormData();

      formData.append("prompt", prompt);
      formData.append("conversationId", conversation._id);
      formData.append("agent", selectedAgent.toLowerCase());

      if (selectedFile) {
        formData.append("file", selectedFile);
      }

      dispatch(
        addMessage({
          role: "user",
          content: prompt,
        })
      );

      const data = await sendMessage(formData);

      if (!data) {
        throw new Error("No response received from server.");
      }

      dispatch(setArtifacts(data.artifacts || []));

      dispatch(
        addMessage({
          role: "assistant",
          content: data.answer || "",
          images: data.images || [],
        })
      );

      setValue("");
      setSelectedFile(null);
      setShowModels(false);

      if (fileRef.current) {
        fileRef.current.value = "";
      }

    } catch (error) {
      console.error("SEND MESSAGE ERROR:", error);

      alert(
        error?.response?.data?.message ||
        error.message ||
        "Something went wrong. Please try again."
      );

    } finally {
      dispatch(setIsLoading(false));
    }
  };

  const canSend =
    value.trim().length > 0 || selectedFile !== null;

  return (
    <div className="w-full shrink-0 overflow-visible px-2.5 sm:px-3 md:px-5 py-2 md:py-4 border-t border-white/[0.06] bg-[#0d0f14]">

      <div className="flex flex-col gap-2 bg-white/[0.03] border border-white/[0.07] rounded-2xl px-3 md:px-4 pt-3 md:pt-3.5 pb-2.5 md:pb-3">

        {/* Desktop Agent Selector */}
        <div className="hidden md:flex w-full gap-2 flex-wrap">

          {agents.map((agent) => {
            const isActive = selectedAgent === agent.label;
            const Icon = agent.icon;

            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => setSelectedAgent(agent.label)}
                disabled={isLoading}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border transition-all
                  ${
                    isActive
                      ? "bg-indigo-500 text-white border-indigo-400"
                      : "bg-white/[0.03] text-slate-400 border-white/[0.07] hover:bg-white/[0.08]"
                  }`}
              >
                <Icon size={14} />
                {agent.label}
              </button>
            );
          })}

        </div>

        {/* Selected File Preview */}
        {selectedFile && (
          <div className="my-1 md:my-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">

              {selectedFile.type === "application/pdf" ? (
                <FileText size={16} className="text-red-400" />
              ) : (
                <img
                  src={previewUrl}
                  alt="Selected file preview"
                  className="h-10 w-10 rounded-xl object-cover"
                />
              )}

              <div>
                <p className="text-xs text-white max-w-[180px] truncate">
                  {selectedFile.name}
                </p>

                <p className="text-[10px] text-slate-500">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              </div>

              <button
                type="button"
                disabled={isLoading}
                className="ml-2"
                onClick={removeFile}
              >
                <X
                  size={14}
                  className="text-slate-500 hover:text-white"
                />
              </button>

            </div>
          </div>
        )}

        {/* Message Input */}
        <textarea
          placeholder="Ask Anything..."
          onChange={(e) => {
            const newValue = e.target.value;

            setValue(newValue);

            if (newValue.trim().length > 0) {
              setShowModels(false);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          value={value}
          disabled={isLoading}
          className="w-full min-h-[48px] max-h-32 bg-transparent outline-none resize-none text-[16px] md:text-[14px] text-slate-200 placeholder:text-slate-600 leading-relaxed [scrollbar-width:none] [&::-webkit-scrollbar]:hidden disabled:opacity-50"
          rows={2}
        />

        {/* Bottom Actions */}
        <div className="flex items-center justify-between">

          <div className="flex items-center gap-1">

            <input
              type="file"
              accept=".pdf,image/*"
              hidden
              ref={fileRef}
              onChange={handleFileChange}
            />

            {/* Attachment */}
            <button
              type="button"
              disabled={isLoading}
              className="flex items-center justify-center w-9 h-9 md:w-8 md:h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06] transition-all duration-150 bg-transparent cursor-pointer disabled:opacity-50"
              onClick={() => fileRef.current?.click()}
            >
              <Paperclip size={17} />
            </button>

            {/* Microphone */}
            <button
              type="button"
              disabled={isLoading}
              onClick={toggleMic}
              className={`
                flex items-center justify-center w-9 h-9 md:w-8 md:h-8 rounded-lg
                transition-all duration-150 cursor-pointer
                ${
                  listening
                    ? "bg-red-500 text-white"
                    : "text-slate-600 hover:bg-white/[0.05]"
                }
              `}
            >
              {listening ? (
                <MicOff size={17} />
              ) : (
                <Mic size={17} />
              )}
            </button>

            {/* Mobile Models Button */}
            
{/* Mobile Models Button */}
{!value.trim() && (
  <div className="md:hidden relative flex flex-col items-center">

    <button
      type="button"
      disabled={isLoading}
      onClick={() => setShowModels((prev) => !prev)}
      className={`
        flex items-center gap-2 h-9 px-3
        rounded-xl border transition-all duration-200
        ${
          showModels
            ? "bg-indigo-500/15 border-indigo-500/40 text-indigo-300"
            : "bg-white/[0.04] border-white/[0.08] text-slate-400 hover:bg-white/[0.08]"
        }
      `}
    >
      <Menu size={17} />
      <span className="text-xs font-medium">Models</span>
    </button>

    {/* Selected Agent Name */}
    <span className="text-[10px] text-slate-500 mt-1 capitalize">
      {selectedAgent}
    </span>

    {/* Models Dropdown */}
    {showModels && (
      <>
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowModels(false)}
        />

        <div className="
          absolute bottom-full left-0 mb-3 z-50
          w-[260px] p-3 rounded-2xl
          bg-[#191a20] border border-white/10
          shadow-2xl
        ">

          <div className="flex items-center justify-between px-1 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Choose a mode
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Select an agent for your task
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowModels(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-white/10"
            >
              <X size={16} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {agents.map((agent) => {
              const Icon = agent.icon;
              const active = selectedAgent === agent.label;

              return (
                <button
                  key={agent.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setSelectedAgent(agent.label);
                    setShowModels(false);
                  }}
                  className={`
                    flex items-center gap-2 p-3 rounded-xl
                    text-xs font-medium transition-all
                    ${
                      active
                        ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
                        : "bg-white/[0.03] text-slate-400 border border-transparent hover:bg-white/[0.07]"
                    }
                  `}
                >
                  <Icon size={15} />
                  {agent.label}

                  {active && (
                    <Check size={14} className="ml-auto" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </>
    )}
  </div>
)}

          </div>

          {/* Send Button */}
          
{/* Send Button */}
<button
  type="button"
  disabled={!canSend || isLoading}
  onClick={handleSendMessage}
  className={`
    flex items-center justify-center w-9 h-9 md:w-8 md:h-8 rounded-lg
    border-none transition-all duration-200
    ${
      canSend && !isLoading
        ? "bg-gradient-to-br from-indigo-500 to-violet-700 hover:opacity-90 text-white cursor-pointer"
        : "bg-white/[0.05] text-slate-600 cursor-not-allowed"
    }
  `}
>
  {isLoading ? (
    <LoaderCircle size={17} className="animate-spin text-indigo-400" />
  ) : (
    <Send size={15} />
  )}
</button>


        </div>
      </div>
    </div>
  );
}

export default ChatInput;