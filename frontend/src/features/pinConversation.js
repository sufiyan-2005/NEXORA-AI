import api from "../../util/axios";

const pinConversation = async (conversationId) => {
  try {
    const { data } = await api.patch(
      `/api/chat/conversations/${conversationId}/pin`
    );

    return data;
  } catch (error) {
    console.error(
      "PIN CONVERSATION ERROR:",
      error.response?.data || error.message
    );

    throw error;
  }
};

export default pinConversation;