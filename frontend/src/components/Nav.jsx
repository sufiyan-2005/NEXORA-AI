import React from 'react'
import { MessageSquare } from 'lucide-react'
import { useSelector } from 'react-redux'

function Nav() {
    const { selectedConversation } = useSelector(state => state.conversation)
    const { messages } = useSelector(state => state.message)

    return (
        <>
            {selectedConversation && <div className='h-14 flex items-center gap-2.5 px-5 border-b border-white/[0.08] bg-[#0d0f14s]'>
                <div className='flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20'>
                    <MessageSquare className='text-indigo-400' size={14} />
                </div>
                <div className='text-[14px] font-semibold text-slate-100 tracking-tight'>
                    {selectedConversation?.title || "New Chat"}
                </div>
                <diV className='text-[10px] font-medium text-slate-500 bg-white/[0.05] border broder-white/[0.06] px-2 py-0.5 rounded-full'>
                    {messages?.length} Messages
                </diV>
            </div>}
        </>
    )
}

export default Nav