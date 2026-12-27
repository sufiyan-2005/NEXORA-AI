
import {Coins,LogOut,Menu,MessageSquare,PanelLeftIcon,PanelRight,PenSquare,Plus,User,X,Pin,PinOff,Trash2} from "lucide-react";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getConversations } from "../features/getConversations.js";
import { createConversation } from "../features/createConversation.js";
import pinConversationApi from "../features/pinConversation.js";
import deleteConversationApi from "../features/deleteConversation.js";
import logOut from "../features/logOut.js";

import {
    addConversation,
    setConversations,
    setSelectedConversation,
    pinConversation as pinConversationAction,
    deleteConversation as deleteConversationAction
} from "../redux/conversationSlice.js";

import { setMessages } from "../redux/messageSlice.js";
import { setUserdata } from "../redux/userSlice";

import BillingDrawer from "./BillingDrawer";

function SideBar() {

    const [collapsed, setCollapsed] = useState(false);
    const [imageError, setImageError] = useState(false);
    const [showBilling, setShowBilling] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    const dispatch = useDispatch();

    const { conversations, selectedConversation } = useSelector(
        state => state.conversation
    );

    const { userData } = useSelector(state => state.user);

    // Fetch conversations
    useEffect(() => {
    const getConv = async () => {
        const data = await getConversations();
        dispatch(setConversations(data));
    };

    getConv();

}, [userData?._id]);

    // Separate pinned and recent conversations
    const pinnedConversations = conversations.filter(
        conv => conv.isPinned
    );

    const recentConversations = conversations.filter(
        conv => !conv.isPinned
    );

    // Create new conversation
    const handleCreateConversation = async () => {
        try {
            const data = await createConversation();

            dispatch(addConversation(data));
            dispatch(setSelectedConversation(data));
            dispatch(setMessages([]));

            setMobileOpen(false);

        } catch (error) {
            console.error("CREATE CONVERSATION ERROR:", error);
            alert("Unable to create conversation");
        }
    };

    // Pin / Unpin conversation
    const handlePinConversation = async (e, conv) => {

        e.stopPropagation();

        try {

            const data = await pinConversationApi(conv._id);

            dispatch(
                pinConversationAction({
                    conversationId: conv._id,
                    isPinned: data.conversation.isPinned
                })
            );

        } catch (error) {
            console.error("PIN ERROR:", error);
            alert("Unable to pin conversation");
        }
    };

    // Delete conversation
    const handleDeleteConversation = async () => {
  if (!deleteTarget) return;

  try {
    setIsDeleting(true);
    setDeleteError("");

    await deleteConversationApi(deleteTarget._id);

    dispatch(deleteConversationAction(deleteTarget._id));

    if (selectedConversation?._id === deleteTarget._id) {
      dispatch(setSelectedConversation(null));
      dispatch(setMessages([]));
    }

    setDeleteTarget(null);

  } catch (error) {
    console.error("DELETE ERROR:", error.response?.data || error);

    setDeleteError(
      error.response?.data?.message ||
      "Unable to delete conversation. Please try again."
    );

  } finally {
    setIsDeleting(false);
  }
};

    // Conversation row component
    const ConversationItem = ({ conv, pinned = false }) => {

        const isActive =
            selectedConversation?._id === conv._id;

        return (
            <div
                key={conv._id}
                onClick={() => {
                    dispatch(setSelectedConversation(conv));
                    setMobileOpen(false);
                }}
                className={`group flex items-center gap-2 cursor-pointer mb-0.5 px-3 py-2.5 rounded-[10px] border transition-colors duration-150
                ${
                    isActive
                        ? "bg-indigo-500/10 border-indigo-500/[0.18]"
                        : "bg-transparent border-transparent hover:bg-white/[0.04]"
                }`}
            >

                <div
                    className={`flex items-center justify-center shrink-0 w-[28px] h-[28px] rounded-lg
                    ${
                        isActive
                            ? "bg-indigo-500/15 text-indigo-400"
                            : "bg-white/[0.05] text-slate-500"
                    }`}
                >
                    <MessageSquare size={19} />
                </div>

                <span
                    className={`flex-1 min-w-0 text-[13px] font-medium truncate
                    ${isActive ? "text-slate-100" : "text-slate-300"}`}
                >
                    {conv.title || "New Chat"}
                </span>

                <div className={`flex items-center gap-0.5 shrink-0 transition-opacity ${
    pinned
        ? "opacity-100"
        : "opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
}`}>
                    <button
                        type="button"
                        title={pinned ? "Unpin conversation" : "Pin conversation"}
                        onClick={(e) => handlePinConversation(e, conv)}
                        className={`w-7 h-7 flex items-center justify-center rounded-md bg-transparent border-none cursor-pointer transition-colors
                        ${
                            pinned
                                ? "text-indigo-400 hover:bg-indigo-500/10"
                                : "text-slate-500 hover:bg-indigo-500/10 hover:text-indigo-400"
                        }`}
                    >
                        {pinned ? (
                            <PinOff size={15} />
                        ) : (
                            <Pin size={15} />
                        )}
                    </button>

                    <button
  onClick={(e) => {
    e.stopPropagation();
    setDeleteTarget(conv);
    setDeleteError("");
  }}
  className="p-1.5 rounded-md text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition"
  title="Delete conversation"
>
  <Trash2 size={15} />
</button>

                </div>

            </div>
        );
    };

    // Collapsed sidebar
    if (collapsed) {

        return (
            <div className="hidden lg:flex flex-col items-center w-[56px] h-screen bg-[#0d0f14] border-r border-white/[0.06] py-4 gap-1 shrink-0">

                <button
                    className="flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors bg-transparent border-none cursor-pointer mb-1"
                    onClick={() => setCollapsed(false)}
                    title="Expand sidebar"
                >
                    <PanelRight />
                </button>

                <button
                    className="flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors bg-transparent border-none cursor-pointer"
                    onClick={handleCreateConversation}
                    title="New Chat"
                >
                    <Plus size={19} />
                </button>

                <div className="flex-1 w-full overflow-y-auto px-2 pt-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

                    {conversations.map((conv) => {

                        const isActive =
                            selectedConversation?._id === conv._id;

                        return (
                            <button
                                key={conv._id}
                                title={`${conv.title || "New Chat"}${conv.isPinned ? " (Pinned)" : ""}`}
                                onClick={() => dispatch(setSelectedConversation(conv))}
                                className={`w-full flex items-center justify-center mb-1 p-2.5 rounded-[10px] border cursor-pointer transition-colors
                                ${
                                    isActive
                                        ? "bg-indigo-500/10 border-indigo-500/[0.18] text-indigo-400"
                                        : "bg-transparent border-transparent text-slate-500 hover:bg-white/[0.04]"
                                }`}
                            >
                                <MessageSquare size={19} />
                            </button>
                        );

                    })}

                </div>

                <button
                    onClick={() => setCollapsed(false)}
                    title="Account"
                    className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-white/[0.05] bg-transparent border-none cursor-pointer"
                >
                    {userData?.avatar && !imageError ? (
                        <img
                            src={userData.avatar}
                            alt="Profile"
                            onError={() => setImageError(true)}
                            className="w-8 h-8 rounded-lg object-cover"
                        />
                    ) : (
                        <User size={19} />
                    )}
                </button>

                

            </div>
        );
    }

    // Expanded sidebar
    return (
        <>

            {/* Mobile open button */}
            <button
                className="lg:hidden fixed top-3.5 left-4 z-50 flex items-center justify-center w-8 h-8 rounded-lg bg-[#0d0f14] border border-white/[0.06] text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                onClick={() => setMobileOpen(true)}
            >
                <Menu size={19} />
            </button>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    onClick={() => setMobileOpen(false)}
                    className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                />
            )}

            <div
                className={`fixed lg:static inset-y-0 left-0 z-50 w-[270px] h-screen shrink-0 bg-[#0d0f14] border-r border-white/[0.06] transition-transform duration-250
                ${
                    mobileOpen
                        ? "translate-x-0"
                        : "-translate-x-full lg:translate-x-0"
                }`}
            >

                <div className="flex flex-col h-full">

                    {/* Header */}
                    <div className="flex items-center gap-2.5 px-4 py-4 border-b border-white/[0.06]">

                        <button
                            className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors bg-transparent border-none cursor-pointer"
                            onClick={() => setCollapsed(true)}
                            title="Collapse sidebar"
                        >
                            <PanelLeftIcon />
                        </button>

                        <button
                            onClick={() => setMobileOpen(false)}
                            className="lg:hidden flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 bg-transparent border-none cursor-pointer"
                        >
                            <X />
                        </button>

                        <span className="text-[16px] font-semibold text-slate-100 tracking-tight flex-1">
                            NEXORA AI
                        </span>

                        <span className="text-[10px] font-medium text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full tracking-wide">
                            {userData?.plan || "free"}
                        </span>

                        <button
                            className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] bg-transparent border-none cursor-pointer"
                            onClick={handleCreateConversation}
                            title="New Chat"
                        >
                            <PenSquare size={19} />
                        </button>

                    </div>

                    {/* New Chat */}
                    <div className="px-4 pt-4 pb-1">

                        <button
                            className="w-full flex items-center justify-center gap-2 text-sm font-medium text-white bg-linear-to-br from-indigo-500 to-violet-700 rounded-xl py-[10px] border-none cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={handleCreateConversation}
                        >
                            <Plus size={19} />
                            New Chat
                        </button>

                    </div>

                    {/* Conversation sections */}
                    <div className="flex-1 overflow-y-auto px-2.5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

                        {/* Pinned */}
                        {pinnedConversations.length > 0 && (
                            <>

                                <div className="px-2.5 pt-4 pb-2 text-[10.5px] font-semibold uppercase tracking-widest text-indigo-400">
                                    Pinned
                                </div>

                                {pinnedConversations.map((conv) => (
                                    <ConversationItem
                                        key={conv._id}
                                        conv={conv}
                                        pinned={true}
                                    />
                                ))}

                            </>
                        )}

                        {/* Recents */}
                        <div className="px-2.5 pt-4 pb-2 text-[10.5px] font-semibold uppercase tracking-widest text-slate-600">
                            Recents
                        </div>

                        {recentConversations.length === 0 && (
                            <p className="px-3 py-3 text-xs text-slate-600">
                                No Recent Conversations
                            </p>
                        )}

                        {recentConversations.map((conv) => (
                            <ConversationItem
                                key={conv._id}
                                conv={conv}
                                pinned={false}
                            />
                        ))}

                    </div>

                    {/* User profile */}
                    <div className="mx-2.5 h-px bg-white/[0.06]" />

                    <div className="px-3.5 py-3.5">

                        {userData ? (

                            <div className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-white/[0.05] transition-colors">

                                <div className="relative shrink-0">

                                    {userData?.avatar && !imageError ? (

                                        <img
                                            className="w-9 h-9 rounded-[10px] object-cover border-2 border-indigo-500/25"
                                            src={userData.avatar}
                                            alt="Profile"
                                            onError={() => setImageError(true)}
                                        />

                                    ) : (

                                        <div className="w-9 h-9 rounded-[10px] bg-white/[0.06] flex items-center justify-center">
                                            <User size={19} className="text-slate-400" />
                                        </div>

                                    )}

                                </div>

                                <div className="flex-1 min-w-0">

                                    <p className="text-[13.5px] font-semibold text-slate-100 truncate">
                                        {userData?.name || "user"}
                                    </p>

                                    <p className="text-[11px] text-slate-600 mt-px">
                                        {userData?.plan || "free plan"}
                                    </p>

                                </div>

                                <div className="flex gap-1">

                                    <button
                                        onClick={() => setShowBilling(true)}
                                        title="Billing"
                                        className="flex items-center justify-center w-7 h-7 rounded-[7px] border-none bg-transparent text-yellow-600 cursor-pointer hover:bg-white/[0.08] hover:text-slate-400 transition-all"
                                    >
                                        <Coins size={20} />
                                    </button>

                                    <button
                                        title="Logout"
                                        className="flex items-center justify-center w-7 h-7 rounded-[7px] border-none bg-transparent text-slate-600 cursor-pointer hover:bg-white/[0.08] hover:text-slate-400 transition-all"
                                        onClick={() => {
                                            logOut();
                                            dispatch(setUserdata(null));
                                            dispatch(setConversations([]));
                                            dispatch(setSelectedConversation(null));
                                            dispatch(setMessages([]));
                                        }}
                                    >
                                        <LogOut size={20} />
                                    </button>

                                </div>

                            </div>

                        ) : (

                            <button className="w-full flex items-center justify-center gap-2 text-sm font-medium text-slate-200 bg-white/[0.05] border border-white/[0.08] rounded-xl py-[11px] cursor-pointer hover:bg-white/[0.08] transition-colors">
                                Login
                            </button>

                        )}

                    </div>

                </div>

            </div>

            <BillingDrawer
                open={showBilling}
                onClose={() => setShowBilling(false)}
            />

            {deleteTarget && (
  <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">

    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171717] shadow-2xl p-6">

      <div className="flex items-center gap-3 mb-4">

        <div className="w-11 h-11 rounded-full bg-red-500/10 flex items-center justify-center">
          <Trash2 className="text-red-400" size={21} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">
            Delete conversation?
          </h2>

          <p className="text-sm text-gray-400">
            This action cannot be undone.
          </p>
        </div>

      </div>

      <p className="text-sm text-gray-300 mb-6">
        Are you sure you want to delete{" "}
        <span className="font-semibold text-white">
          "{deleteTarget.title || "New Chat"}"
        </span>
        ?
      </p>

      {deleteError && (
        <p className="text-sm text-red-400 mb-4">
          {deleteError}
        </p>
      )}

      <div className="flex justify-end gap-3">

        <button
          disabled={isDeleting}
          onClick={() => {
            setDeleteTarget(null);
            setDeleteError("");
          }}
          className="px-4 py-2 rounded-lg bg-white/5 text-gray-300 hover:bg-white/10 transition disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          disabled={isDeleting}
          onClick={handleDeleteConversation}
          className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium transition disabled:opacity-50"
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>

      </div>

    </div>

  </div>
)}

        </>
    );
}

export default SideBar;