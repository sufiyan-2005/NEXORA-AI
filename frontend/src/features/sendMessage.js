
import api from '../../util/axios'

async function sendMessage(payload) {
    try {
        const { data } = await api.post("/api/agent/chat", payload);
        return data;
    } catch (error) {
        console.error("API ERROR:", error.response?.data || error.message);
        throw error;
    }
}

export default sendMessage;


// import React from 'react'
// import api from '../../util/axios'

// async function sendMessage(payload) {
  
//     try {
//       const {data}=await api.post("/api/agent/chat",payload)
//       return data  
//     } catch (error) {
//         console.log(error)
//         return null      
//     }
// }

// export default sendMessage