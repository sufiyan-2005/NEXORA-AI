
import axios from "axios";

export const deductCredits = async (userId, agent) => {
    try {
        const { data } = await axios.post(
            `${process.env.AUTH_SERVICES}/deduct-credits`,
            {
                userId,
                agent
            }
        );

        console.log("CREDITS DEDUCTED:", data);

        return data;

    } catch (error) {
        console.error(
            "DEDUCT CREDITS ERROR:",
            error.response?.data || error.message
        );

        throw new Error(
            error.response?.data?.message || "Credit deduction failed."
        );
    }
};


// import axios from "axios"

// export const deductCredits=async (userId,agent)=>{
//     try {
//        const {data}=await axios.post(`${process.env.AUTH_SERVICES}/deduct-credits`,{userId,agent})
//        return data
//     } catch (error) {
//         console.log(error)
//         return null
//     }
// }