import React from 'react'
import api from '../../util/axios'

export default async function logOut() {
  try {
    const {data} = await api.get("/api/auth/logout")
    console.log(data)
  } catch (error) {
    console.log(error)
  }
}