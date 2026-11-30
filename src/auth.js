import { kayitOl, girisYap } from './auth'
import { supabase } from './supabaseClient'

export async function kayitOl(email, sifre, kullaniciAdi) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password: sifre,
    options: { data: { username: kullaniciAdi } },
  })
  if (error) throw error
  return data
}

export async function girisYap(email, sifre) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: sifre,
  })
  if (error) throw error
  return data
}

export async function cikisYap() {
  await supabase.auth.signOut()
}
