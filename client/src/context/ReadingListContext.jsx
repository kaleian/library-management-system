import { createContext, useContext, useReducer, useEffect } from 'react'

export const ReadingListContext = createContext(null)

const STORAGE_KEY = 'readingList'

function getInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch (error) {
    console.error('Failed to load reading list from localStorage:', error)
    return []
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload
      if (!book || !book.id) return state
      // Prevent duplicates
      if (state.some((b) => b.id === book.id)) {
        return state
      }
      return [...state, book]
    }

    case 'REMOVE_BOOK': {
      const id = action.payload?.id ?? action.payload
      return state.filter((b) => b.id !== id)
    }

    case 'CLEAR_LIST': {
      return []
    }

    default:
      return state
  }
}

export function ReadingListProvider({ children }) {
  const [state, dispatch] = useReducer(readingListReducer, [], getInitialState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (error) {
      console.error('Failed to persist reading list to localStorage:', error)
    }
  }, [state])

  const addBook = (book) => {
    dispatch({ type: 'ADD_BOOK', payload: book })
  }

  const removeBook = (idOrBook) => {
    const id = typeof idOrBook === 'object' ? idOrBook.id : idOrBook
    dispatch({ type: 'REMOVE_BOOK', payload: { id } })
  }

  const clearList = () => {
    dispatch({ type: 'CLEAR_LIST' })
  }

  const isInList = (id) => {
    return state.some((b) => b.id === id)
  }

  const value = {
    state,
    dispatch,
    readingList: state,
    items: state,
    count: state.length,
    addBook,
    removeBook,
    clearList,
    isInList,
  }

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  )
}

export function useReadingList() {
  const context = useContext(ReadingListContext)
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider')
  }
  return context
}

export default ReadingListContext
