
import { createSlice } from "@reduxjs/toolkit";

const conversationSlice = createSlice({
    name: "conversation",

    initialState: {
        conversations: [],
        selectedConversation: null
    },

    reducers: {
        setConversations: (state, action) => {
            state.conversations = action.payload;
        },

        addConversation: (state, action) => {
            state.conversations.unshift(action.payload);
        },

        setSelectedConversation: (state, action) => {
            state.selectedConversation = action.payload;
        },

        setConvTitle: (state, action) => {
            const { title, conversationId } = action.payload;

            state.conversations = state.conversations.map((conv) =>
                conv._id === conversationId
                    ? { ...conv, title }
                    : conv
            );

            if (state.selectedConversation?._id === conversationId) {
                state.selectedConversation = {
                    ...state.selectedConversation,
                    title
                };
            }
        },

        // PIN / UNPIN
        pinConversation: (state, action) => {
            const { conversationId, isPinned } = action.payload;

            state.conversations = state.conversations.map((conv) =>
                conv._id === conversationId
                    ? { ...conv, isPinned }
                    : conv
            );

            // Pinned conversations first
            state.conversations.sort((a, b) => {
                if (a.isPinned !== b.isPinned) {
                    return Number(b.isPinned) - Number(a.isPinned);
                }

                return new Date(b.updatedAt || 0) -
                    new Date(a.updatedAt || 0);
            });

            if (state.selectedConversation?._id === conversationId) {
                state.selectedConversation = {
                    ...state.selectedConversation,
                    isPinned
                };
            }
        },

        // DELETE
        deleteConversation: (state, action) => {
            const conversationId = action.payload;

            state.conversations = state.conversations.filter(
                (conv) => conv._id !== conversationId
            );

            if (state.selectedConversation?._id === conversationId) {
                state.selectedConversation = null;
            }
        }
    }
});

export const {
    setConversations,
    addConversation,
    setSelectedConversation,
    setConvTitle,
    pinConversation,
    deleteConversation
} = conversationSlice.actions;

export default conversationSlice.reducer;



// import { createSlice } from "@reduxjs/toolkit";

// const conversationSlice=createSlice({
//     name:"conversation",
//     initialState:{
//       conversations:[],
//       selectedConversation:null
//     },
//     reducers:{
//        setConversations:(state,action)=>{
//         state.conversations=action.payload
//        },
//        addConversation: (state, action) => {
//     state.conversations.unshift(action.payload);

//     state.conversations.sort((a, b) => {
//         if (a.isPinned !== b.isPinned) {
//             return Number(b.isPinned) - Number(a.isPinned);
//         }

//         return new Date(b.updatedAt || 0) -
//             new Date(a.updatedAt || 0);
//     });
// },,
//         setSelectedConversation:(state,action)=>{
//         state.selectedConversation=action.payload
//        },

//       setConvTitle:(state,action)=>{
//            const {title,conversationId}=action.payload
//            state.conversations=state.conversations.map((conv)=>(
//             conv._id==conversationId?(
//              { ...conv,title}
//             ):conv
//            )) 

//            if(state.selectedConversation?._id==conversationId){
//                state.selectedConversation={...state.selectedConversation,title}
//            }
//       }

//     }
   
// })

// export const {setConversations,addConversation,setSelectedConversation,setConvTitle}=conversationSlice.actions 
// export default conversationSlice.reducer

