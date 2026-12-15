import { useCallback, useRef, useState } from 'react'

export function useLocalStorage(key, initialValue) {
  const [initialState] = useState(() => {
    try {
      const savedValue = window.localStorage.getItem(key)
      return {
        value: savedValue === null ? initialValue : JSON.parse(savedValue),
        error: '',
      }
    } catch (error) {
      console.error(`Unable to read "${key}" from localStorage.`, error)
      return {
        value: initialValue,
        error: 'Saved data could not be read from this browser.',
      }
    }
  })
  const [value, setValue] = useState(initialState.value)
  const [storageError, setStorageError] = useState(initialState.error)
  const valueRef = useRef(value)

  const updateValue = useCallback((nextValue) => {
    const updatedValue =
      typeof nextValue === 'function' ? nextValue(valueRef.current) : nextValue
    valueRef.current = updatedValue
    try {
      window.localStorage.setItem(key, JSON.stringify(updatedValue))
      setStorageError('')
    } catch (error) {
      console.error(`Unable to save "${key}" to localStorage.`, error)
      setStorageError('Your latest changes could not be saved in this browser.')
    }
    setValue(updatedValue)
  }, [key])

  return [value, updateValue, storageError]
}
