import api from "../../util/axios";

export const getConversations = async () => {
    try {
        const { data } = await api.get("/api/chat/get-conversations");
        return data;
    } catch (error) {
        console.error(
            "GET CONVERSATIONS ERROR:",
            error.response?.data || error.message
        );

        throw error;
    }
};

export default getConversations;


// import api from "../../util/axios"

// export const getConversations = async () => {
//     try {
//         const {data}=await api.get("/api/chat/get-conversations")
//         return data
//     } catch (error) {
//         console.log(error)
//         return []
//     }
// }

// export default getConversations