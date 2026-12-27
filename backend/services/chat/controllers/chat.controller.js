
import Conversation from "../models/conversation.model.js"
import Message from "../models/message.model.js"

export const createConversation = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"]

    console.log("userId", userId)

    const conversation = await Conversation.create({
      userId: userId
    })

    return res.status(200).json(conversation)

  } catch (error) {
    return res.status(500).json({
      message: `create conversation error ${error}`
    })
  }
}

export const getConversations = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"]

    console.log("userId", userId)

    const conversations = await Conversation.find({
      userId: userId
    }).sort({ updatedAt: -1 })

    return res.status(200).json(conversations)

  } catch (error) {
    return res.status(500).json({
      message: `get conversation error ${error}`
    })
  }
}

export const updateConversation = async (req, res) => {
  try {
    const { id, title } = req.body

    const conversation = await Conversation.findByIdAndUpdate(id, {
      title
    })

    return res.status(200).json(conversation)

  } catch (error) {
    return res.status(500).json({
      message: `update conversation error ${error}`
    })
  }
}

export const saveMessage = async (req, res) => {
  try {
    const { conversationId, role, content, images, artifacts } = req.body

    const message = await Message.create({
      conversationId,
      content,
      role,
      images,
      artifacts
    })

    return res.status(200).json(message)

  } catch (error) {
    return res.status(500).json({
      message: `save message error ${error}`
    })
  }
}

export const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      conversationId: req.params.conversationId
    })

    return res.status(200).json(messages)

  } catch (error) {
    return res.status(500).json({
      message: `get messages error ${error}`
    })
  }
}

// DELETE CONVERSATION
export const deleteConversation = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"]
    const { conversationId } = req.params

    // Check whether conversation belongs to this user
    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId: userId
    })

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found"
      })
    }

    // Delete all messages of this conversation
    await Message.deleteMany({
      conversationId: conversationId
    })

    // Delete conversation
    await Conversation.findByIdAndDelete(conversationId)

    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully"
    })

  } catch (error) {
    console.error("DELETE CONVERSATION ERROR:", error)

    return res.status(500).json({
      message: "Failed to delete conversation",
      error: error.message
    })
  }
}


export const pinConversation = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const { conversationId } = req.params;

    // Find user's conversation
    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId: userId
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found"
      });
    }

    // Toggle pin status
    conversation.isPinned = !conversation.isPinned;

    await conversation.save();

    return res.status(200).json({
      success: true,
      message: conversation.isPinned
        ? "Conversation pinned successfully"
        : "Conversation unpinned successfully",
      conversation
    });

  } catch (error) {
    console.error("PIN CONVERSATION ERROR:", error);

    return res.status(500).json({
      message: "Failed to pin conversation",
      error: error.message
    });
  }
};





// import Conversation from "../models/conversation.model.js"
// import Message from "../models/message.model.js"

// export const createConversation = async (req , res) => {
//     try {
//         const userId = req.headers["x-user-id"]
//         console.log("userId" , userId)
//         const conversation = await Conversation.create({
//             userId:userId
//         })
//         return res.status(200).json(conversation)
//     } catch (error) {
//         return res.status(500).json({message:`create conversation error ${error}`})
//     }
// }

// export const getConversations = async (req, res) => {
//   try {
//     const userId = req.headers["x-user-id"];
//     console.log("userId", userId);

//     if (!userId) {
//       return res.status(200).json([]); // Agar userId na mile toh empty array return karo
//     }

//     // Query aur sort bilkul clean syntax me:
//     const conversations = await Conversation.find({ userId })
//       .sort({ updatedAt: -1 });

//     return res.status(200).json(conversations);
//   } catch (error) {
//     console.log("get conversation error", error);
//     return res.status(500).json({ message: `get conversation error ${error}` });
//   }
// };
// // export const getConversations = async (req , res) => {
// //     try {
// //         const userId = req.headers["x-user-id"]
// //         console.log("userId" , userId)
// //         const conversations = await Conversation.find({
// //             userId:userId
// //         }).sort({updatedAt:-1})

// //         return res.status(200).json(conversations)
// //     } catch (error) {
// //         return res.status(500).json({message:`get conversation error ${error}`})
// //     }
// // }

// export const updateConversation = async (req , res) => {
//     try {
//         const{id , title}=req.body
//         const conversation= await Conversation.findByIdAndUpdate(id,{
//             title
//         })

//         return res.status(200).json(conversation)
//     } catch (error) {
//         return res.status(500).json({message:`update conversation error ${error}`})
//     }
// }

// export const saveMessage = async (req , res)=>{
//     try {
//         const {conversationId,role,content,images}=req.body
//         const message = await Message.create({
//             conversationId,
//             content,
//             role,
//             images
//         })
//         return res.status(200).json(message)
//     } catch (error) {
//         return res.status(500).json({message:`save message error${error}`})
//     }
// }

// export const getMessages= async (req , res)=>{
//     try {                                        // pphele create the .find ki jagah line 79
//         const messages= await Message.find({
//             conversationId:req.params.conversationId
//         }).sort({createdAt:-1})
//         return res.status(200).json(messages)
//     } catch (error) {
//         return res.status(500).json({message:`get message error${error}`})
//     }
// }