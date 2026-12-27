
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

function LoadingAnimation() {
  const thinkingLabels = [
    "Thinking",
    "Analyzing",
    "Reasoning",
    "Generating",
  ];

  const [labelIndex, setLabelIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setLabelIndex((prev) => (prev + 1) % thinkingLabels.length);
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-3 py-2">

      {/* Glowing Animated Orb */}
      <div className="relative flex items-center justify-center w-9 h-9 shrink-0">

        {[0, 0.6].map((delay, i) => (
          <motion.div
            key={i}
            className="absolute inset-0 rounded-full border border-indigo-400/40"
            animate={{
              scale: [0.6, 1.6],
              opacity: [0.6, 0],
            }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              delay,
              ease: "easeOut",
            }}
          />
        ))}

        <motion.div
          className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-cyan-300 to-violet-400"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 1.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            boxShadow: "0 0 15px rgba(129,140,248,0.8)",
          }}
        />
      </div>

      {/* Animated Label */}
      <div className="flex items-center gap-2">

        <AnimatePresence mode="wait">
          <motion.span
            key={thinkingLabels[labelIndex]}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.25 }}
            className="text-sm font-medium text-slate-400 tracking-normal"
          >
            {thinkingLabels[labelIndex]}
          </motion.span>
        </AnimatePresence>

        {/* Three Animated Dots */}
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-1 h-1 rounded-full bg-indigo-400"
              animate={{
                opacity: [0.3, 1, 0.3],
                y: [0, -3, 0],
              }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                delay: i * 0.15,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

      </div>
    </div>
  );
}

export default LoadingAnimation;




// import React, { useEffect, useState } from 'react'
// import { AnimatePresence, motion } from "motion/react"
// function LoadingAnimation() {

//     const Thinking_Lables = ["Thinking", "Analyzing", "Reasoning", "Generating"]
//     const [labelIndex, setLabelIndex] = useState(0)

//     useEffect(() => {
//         const interval = setInterval(() => {
//             setLabelIndex((prev) => (prev + 1) % Thinking_Lables.length)
//         }, 1800)
//         return () => clearInterval(interval)
//     }, [])

//     const label = Thinking_Lables[labelIndex]

//     return (
//         <div className='flex items-center gap-3 max-w-[72%] py-1'>
//             <div className='relative w-9 h-9 flex items-center justify-center shrink-0'>
//                 {
//                     [0, 0.45, 0.9].map((delay, i) => (
//                         <motion.div
//                             key={i}
//                             className="absolute inset-0 rounded-full border border-cyan-400/30"
//                             initial={{ scale: 0.3, opacity: 0.55 }}
//                             animate={{ scale: 1.7, opacity: 0 }}
//                             transition={{
//                                 duration: 1.8,
//                                 repeat: Infinity,
//                                 delay,
//                                 ease: "easeOut",
//                             }}

//                         />
//                     ))
//                 }

//                 <motion.span
//                     className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-cyan-300 to-violet-400"
//                     style={{ boxShadow: "0 0 14px rgba(125,211,252,0.55)" }}
//                     animate={{ scale: [1, 1.25, 1] }}
//                     transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}


//                 />
//             </div>
//             <div className='flex overflow-hidden'>
//                 <AnimatePresence mode='wait'>
//                     <motion.div
//                         key={label}
//                         className="flex"
//                         initial={{ opacity: 0, y: 6 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         exit={{ opacity: 0, y: -6 }}
//                         transition={{ duration: 0.25, ease: "easeOut" }}
//                     >
//                         {
//                             label.split("").map((ch, i) => (
//                                 <motion.div
//                                     key={i}
//                                     className="text-[13px] font-medium tracking-wide text-slate-400"
//                                     animate={{ opacity: [0.3, 1, 0.3] }}
//                                     transition={{
//                                         duration: 1.4,
//                                         repeat: Infinity,
//                                         ease: "easeInOut",
//                                         delay: i * 0.07,
//                                     }}

//                                 >
//                                     {ch}
//                                 </motion.div>
//                             ))
//                         }

//                     </motion.div>
//                 </AnimatePresence>
//             </div>

//         </div>
//     )
// }

// export default LoadingAnimation
