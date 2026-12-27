import React from 'react'
import api from '../../util/axios'

async function getMessages(id) {
  try {
    const {data}=await api.get(`/api/chat/get-messages/${id}`)
    //console.log("Messages for: ",data)
    return data
  } catch (error) {
    console.log(error)
    return []
  }
}

export default getMessages