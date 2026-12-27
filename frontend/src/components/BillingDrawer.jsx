
import React, { useState } from 'react'
import { AnimatePresence, motion } from "motion/react"
import { Crown, X } from 'lucide-react'
import { useSelector, useDispatch } from 'react-redux'
import { createOrder } from '../features/createOrder'
import { verifyPayment } from '../features/verifyPayment'

function BillingDrawer({ open, onClose }) {

    const { userData } = useSelector(state => state.user)
    const dispatch = useDispatch()

    const [loadingPlan, setLoadingPlan] = useState(null)

    const credits = userData?.credits || 0
    const totalCredits = userData?.totalCredits || 100

    const creditPercentage = Math.min(
        100,
        Math.max(0, (credits / totalCredits) * 100)
    )

    const handleUpgrade = async (plan) => {

        if (loadingPlan) return

        try {
            setLoadingPlan(plan)

            // Create Razorpay order
            const data = await createOrder(plan)

            if (!data?.order?.id) {
                throw new Error("Order creation failed")
            }

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: data.order.amount,
                currency: data.order.currency,
                name: "NEXORA AI",
                description: `${data?.plan?.name || plan} Plan`,
                order_id: data.order.id,

                handler: async (response) => {
                    try {
                        // Verify payment on backend
                        const result = await verifyPayment(response)

                        console.log("Payment verified:", result)

                        // Refresh user data here if your Redux
                        // store has a user refresh action.

                        alert("Payment successful! Your plan has been upgraded.")

                        onClose()

                    } catch (error) {
                        console.error("Payment verification failed:", error)
                        alert("Payment verification failed. Please contact support.")
                    } finally {
                        setLoadingPlan(null)
                    }
                },

                modal: {
                    ondismiss: () => {
                        setLoadingPlan(null)
                    }
                },

                theme: {
                    color: "#4F46E5"
                }
            }

            const razorpay = new window.Razorpay(options)

            razorpay.on("payment.failed", (response) => {
                console.error("Payment failed:", response.error)
                setLoadingPlan(null)
                alert(response.error?.description || "Payment failed")
            })

            razorpay.open()

        } catch (error) {
            console.error("Upgrade error:", error)
            alert(error?.message || "Something went wrong")
            setLoadingPlan(null)
        }
    }

    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* Background Overlay */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.5 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black z-40"
                    />

                    {/* Billing Drawer */}
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ duration: 0.25 }}
                        className="fixed right-0 top-0 z-50 h-screen w-[380px] max-w-full bg-[#0f1117] border-l border-white/10 shadow-2xl flex flex-col"
                    >

                        {/* Header */}
                        <div className="flex items-center justify-between p-5 border-b border-white/10">

                            <div>
                                <div className="text-white text-lg font-semibold">
                                    Billing
                                </div>

                                <div className="text-slate-400 text-sm">
                                    Plans & Credits
                                </div>
                            </div>

                            <button
                                onClick={onClose}
                                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center"
                            >
                                <X size={18} className="text-slate-300" />
                            </button>

                        </div>

                        {/* Current Plan */}
                        <div className="p-5">

                            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">

                                <div className="flex justify-between items-center">

                                    <div>
                                        <p className="text-slate-400 text-sm">
                                            Current Plan
                                        </p>

                                        <h3 className="text-white text-xl font-bold capitalize">
                                            {userData?.plan || "free"}
                                        </h3>
                                    </div>

                                    <Crown className="text-yellow-400" />

                                </div>

                                {/* Credits */}
                                <div className="mt-5">

                                    <div className="flex justify-between text-xs text-slate-400 mb-2">
                                        <span>Credits</span>

                                        <span>
                                            {credits}/{totalCredits}
                                        </span>
                                    </div>

                                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">

                                        <div
                                            className="h-full bg-indigo-500 transition-all duration-500"
                                            style={{
                                                width: `${creditPercentage}%`
                                            }}
                                        />

                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* Plans */}
                        <div className="px-5 flex-1 overflow-auto space-y-4">

                            {/* Starter Plan */}
                            <div className="rounded-xl border border-white/10 p-4">

                                <h3 className="text-white font-semibold">
                                    Starter Plan
                                </h3>

                                <p className="text-indigo-400 text-2xl font-bold mt-2">
                                    ₹199
                                </p>

                                <p className="text-slate-400 text-sm mt-1">
                                    500 Credits
                                </p>

                                <button
                                    disabled={loadingPlan !== null}
                                    className="mt-4 w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed py-2 text-white"
                                    onClick={() => handleUpgrade("starter")}
                                >
                                    {loadingPlan === "starter"
                                        ? "Processing..."
                                        : "Upgrade"}
                                </button>

                            </div>

                            {/* Pro Plan */}
                            <div className="rounded-xl border border-white/10 p-4">

                                <h3 className="text-white font-semibold">
                                    Pro Plan
                                </h3>

                                <p className="text-indigo-400 text-2xl font-bold mt-2">
                                    ₹499
                                </p>

                                <p className="text-slate-400 text-sm mt-1">
                                    1000 Credits
                                </p>

                                <button
                                    disabled={loadingPlan !== null}
                                    className="mt-4 w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed py-2 text-white"
                                    onClick={() => handleUpgrade("pro")}
                                >
                                    {loadingPlan === "pro"
                                        ? "Processing..."
                                        : "Upgrade"}
                                </button>

                            </div>

                        </div>

                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}

export default BillingDrawer


// import React from 'react'
// import { AnimatePresence, motion } from "motion/react"
// import { Crown, X } from 'lucide-react'
// import { useSelector } from 'react-redux'
// import { createOrder } from '../features/createOrder'
// import { verifyPayment } from '../features/verifyPayment'
// function BillingDrawer({ open, onClose }) {

//     const { userData } = useSelector(state => state.user)

//     const handleUpgrade = async (plan) => {
//         try {
//             const data = await createOrder(plan)
//             const options = {
//                 key: import.meta.env.VITE_RAZORPAY_KEY_ID,
//                 amount: data?.order?.amount,
//                 currency: data?.order?.currency,
//                 name: "CortexAI",
//                 description: `${data?.plan?.name} Plan`,
//                 order_id: data?.order?.id,
//                 handler: async (response) => {
//                     try {
//                         const data = await verifyPayment(response)
//                         console.log(data)
//                     } catch (error) {
//                         console.log(error)
//                     }
//                 },
//                 theme: {
//                     color: "#4F46E5"
//                 }
//             }

//             const razorpay = new window.Razorpay(options)
//             razorpay.open()
//         } catch (error) {
//             console.log(error)
//         }
//     }
//     return (
//         <AnimatePresence>
//             {open && <> <motion.div
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: .5 }}
//                 exit={{ opacity: 0 }}
//                 onClick={onClose}
//                 className="fixed inset-0 bg-black z-40"
//             />
//                 <motion.div
//                     initial={{ x: "100%" }}
//                     animate={{ x: 0 }}
//                     exit={{ x: "100%" }}
//                     transition={{ duration: .25 }}
//                     className="fixed right-0 top-0 z-50 h-screen w-[380px] bg-[#0f1117] border-l border-white/10 shadow-2xl flex flex-col"

//                 >

//                     <div className='flex items-center justify-between p-5 border-b border-white/10'>
//                         <div>
//                             <div className='text-white text-lg font-semibold'>
//                                 Billing
//                             </div>
//                             <div className='text-slate-400 text-sm'>
//                                 Plans & Credits
//                             </div>
//                         </div>
//                         <button onClick={onClose} className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center"
//                         >
//                             <X size={18} className="text-slate-300" />
//                         </button>
//                     </div>


//                     <div className='p-5'>
//                         <div className='rounded-xl bg-white/[0.04] border border-white/10 p-4'>
//                             <div className='flex justify-between items-center'>
//                                 <div>
//                                     <p className='text-slate-400 text-sm'>
//                                         Current Plan
//                                     </p>
//                                     <h3 className='text-white text-xl font-bold'>
//                                         {userData?.plan || "free"}
//                                     </h3>
//                                 </div>
//                                 <Crown className='text-yellow-400' />
//                             </div>

//                             <div className='mt-5'>
//                                 <div className='flex justify-between text-xs text-slate-400 mb-2'>
//                                     <span>Credits</span>
//                                     <span>{userData.credits || 0}/{userData.totalCredits || 100}</span>
//                                 </div>

//                                 <div className='h-2 rounded-full bg-white/10 overflow-hidden'>
//                                     <div className="h-full bg-indigo-500 transition-all duration-500"
//                                         style={{
//                                             width: `${(
//                                                 (userData?.credits || 0) /
//                                                 (userData?.totalCredits || 1)
//                                             ) * 100
//                                                 }%`
//                                         }}
//                                     />
//                                 </div>


//                             </div>



//                         </div>
//                     </div>

//                     <div className='px-5 flex-1 overflow-auto space-y-4'>

//                         <div className='rounded-xl border border-white/10 p-4'>
//                             <h3 className='text-white font-semibold'>Starter Plan</h3>
//                             <p className='text-indigo-400 text-2xl font-bold mt-2'>₹199</p>
//                             <p className='text-slate-400 text-sm mt-1'>500 Credits</p>
//                             <button className='mt-4 w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2 text-white' onClick={() => handleUpgrade("starter")}>Upgrade</button>
//                         </div>
//                         <div className='rounded-xl border border-white/10 p-4'>
//                             <h3 className='text-white font-semibold'>Pro Plan</h3>
//                             <p className='text-indigo-400 text-2xl font-bold mt-2'>₹499</p>
//                             <p className='text-slate-400 text-sm mt-1'>1000 Credits</p>
//                             <button className='mt-4 w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2 text-white' onClick={() => handleUpgrade("pro")}>Upgrade</button>
//                         </div>
//                     </div>








//                 </motion.div>
//             </>
//             }

//         </AnimatePresence>
//     )
// }

// export default BillingDrawer
