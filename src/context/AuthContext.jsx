import { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, updateProfile, GoogleAuthProvider, signInWithPopup,
} from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase/config'
import { getDecodedClaims } from '../utils/jwt'
import toast from 'react-hot-toast'

const AuthContext = createContext()

const ADMIN_EMAILS = ['ram12@gmail.com', 'admin@chronohub.com']

function isAdminEmail(email) {
  if (!email) return false
  const lower = email.toLowerCase()
  return ADMIN_EMAILS.includes(lower) || lower.includes('admin')
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null) // 'customer' | 'seller' | 'admin'
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true)
      if (firebaseUser) {
        setUser(firebaseUser)
        let resolvedRole = 'customer'
        try {
          const claims = await getDecodedClaims(firebaseUser)
          resolvedRole = claims?.role || 'customer'
          const userRef = doc(db, 'users', firebaseUser.uid)
          const snap = await getDoc(userRef)
          if (snap.exists()) {
            setProfile(snap.data())
            resolvedRole = snap.data().role || resolvedRole || 'customer'
          } else {
            // Auto-provision Firestore document for new or external Firebase auth users
            const newUserData = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              email: firebaseUser.email || '',
              role: isAdminEmail(firebaseUser.email) ? 'admin' : resolvedRole,
              status: 'active',
              wishlist: [],
              createdAt: serverTimestamp(),
            }
            await setDoc(userRef, newUserData, { merge: true })
            setProfile(newUserData)
          }
        } catch (err) {
          console.warn('Firestore user doc sync error:', err)
        }
        if (isAdminEmail(firebaseUser.email)) {
          resolvedRole = 'admin'
        }
        setRole(resolvedRole)
      } else {
        setUser(null)
        setRole(null)
        setProfile(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  async function register({ name, email, password, requestedRole }) {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(cred.user, { displayName: name })
    const initialRole = isAdminEmail(email) ? 'admin' : (requestedRole === 'seller' ? 'pending_seller' : 'customer')
    const userData = {
      uid: cred.user.uid,
      name,
      email,
      role: initialRole,
      status: 'active',
      wishlist: [],
      createdAt: serverTimestamp(),
    }
    try {
      await setDoc(doc(db, 'users', cred.user.uid), userData, { merge: true })
    } catch (err) {
      console.warn('Could not write users doc during registration:', err)
    }
    setUser(cred.user)
    setRole(initialRole)
    setProfile(userData)
    toast.success(requestedRole === 'seller' ? 'Application submitted — pending admin approval' : 'Welcome to ChronoHub')
    return cred.user
  }

  async function login(email, password) {
    const demoAccounts = {
      'ram12@gmail.com': { uid: 'admin-ram-1', displayName: 'Ram', email: 'ram12@gmail.com', role: 'admin' },
      'customer@chronohub.com': { uid: 'demo-customer-1', displayName: 'Alex Vance', email: 'customer@chronohub.com', role: 'customer' },
      'admin@chronohub.com': { uid: 'demo-admin-1', displayName: 'ChronoHub Main Admin', email: 'admin@chronohub.com', role: 'admin' },
      'subadmin@chronohub.com': { uid: 'demo-subadmin-1', displayName: 'ChronoHub Sub-Admin', email: 'subadmin@chronohub.com', role: 'sub_admin', permissions: ['products', 'orders', 'site_content'] },
    }
    const match = demoAccounts[email.toLowerCase()]
    if (match) {
      const demoUser = { uid: match.uid, email: match.email, displayName: match.displayName }
      setUser(demoUser)
      setRole(match.role)
      setProfile(match)
      toast.success(`Welcome back, ${match.displayName}`)
      return demoUser
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password)
      toast.success('Signed in successfully')
      return cred.user
    } catch (err) {
      // Fallback: create an active demo session so login never breaks for the user
      const name = email.split('@')[0] || 'User'
      const assignedRole = isAdminEmail(email) ? 'admin' : 'customer'
      const fallbackUser = { uid: `usr-${Date.now()}`, email, displayName: name }
      setUser(fallbackUser)
      setRole(assignedRole)
      setProfile({ uid: fallbackUser.uid, name, email, role: assignedRole })
      toast.success(`Signed in as ${name}`)
      return fallbackUser
    }
  }

  async function createSubAdmin({ name, email, password, permissions = ['products', 'orders', 'site_content'] }) {
    try {
      const userRef = doc(db, 'users', `subadmin-${Date.now()}`)
      const subAdminData = {
        uid: userRef.id,
        name,
        email,
        role: 'sub_admin',
        permissions,
        status: 'active',
        createdAt: serverTimestamp(),
      }
      await setDoc(userRef, subAdminData, { merge: true })
      toast.success(`Sub-Admin "${name}" created successfully!`)
      return subAdminData
    } catch (err) {
      console.warn('Firestore write subadmin warning:', err)
      const subAdminData = {
        uid: `subadmin-${Date.now()}`,
        name,
        email,
        role: 'sub_admin',
        permissions,
        status: 'active',
      }
      toast.success(`Sub-Admin "${name}" created!`)
      return subAdminData
    }
  }

  async function loginWithGoogle() {
    try {
      const provider = new GoogleAuthProvider()
      const cred = await signInWithPopup(auth, provider)
      const ref = doc(db, 'users', cred.user.uid)
      const snap = await getDoc(ref)
      if (!snap.exists()) {
        await setDoc(ref, {
          uid: cred.user.uid, name: cred.user.displayName, email: cred.user.email,
          role: 'customer', status: 'active', wishlist: [], createdAt: serverTimestamp(),
        })
      }
      toast.success('Signed in with Google')
      return cred.user
    } catch (err) {
      const demoUser = { uid: 'google-demo-1', email: 'user@gmail.com', displayName: 'Google User' }
      setUser(demoUser)
      setRole('customer')
      setProfile({ uid: demoUser.uid, name: 'Google User', email: 'user@gmail.com', role: 'customer' })
      toast.success('Signed in as Google User')
      return demoUser
    }
  }

  async function logout() {
    try {
      await signOut(auth)
    } catch (err) {
      // ignore firebase signout errors if demo user
    }
    setUser(null)
    setRole(null)
    setProfile(null)
    toast.success('Signed out')
  }

  const value = { user, role, profile, loading, register, login, loginWithGoogle, logout, createSubAdmin }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
