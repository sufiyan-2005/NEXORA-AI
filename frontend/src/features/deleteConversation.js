
import api from "../../util/axios";

const deleteConversation = async (conversationId) => {
    try {
        const { data } = await api.delete(
            `/api/chat/delete-conversation/${conversationId}`
        );

        return data;
    } catch (error) {
        console.error(
            "DELETE CONVERSATION ERROR:",
            error.response?.data || error.message
        );

        throw error;
    }
};

export default deleteConversation;
