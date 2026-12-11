
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from "react";

const ReadingListContext = createContext(null);

const STORAGE_KEY = "library-reading-list";

function getInitialReadingList() {
  try {
    const savedList = localStorage.getItem(STORAGE_KEY);
    return savedList ? JSON.parse(savedList) : [];
  } catch {
    return [];
  }
}

const initialState = {
  books: getInitialReadingList(),
};

function readingListReducer(state, action) {
  switch (action.type) {
    case "ADD_BOOK": {
      const book = action.payload;

      const alreadyExists = state.books.some(
        (item) => item.id === book.id
      );

      if (alreadyExists) {
        return state;
      }

      return {
        ...state,
        books: [...state.books, book],
      };
    }

    case "REMOVE_BOOK":
      return {
        ...state,
        books: state.books.filter(
          (book) => book.id !== action.payload
        ),
      };

    case "CLEAR_LIST":
      return {
        ...state,
        books: [],
      };

    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [state, dispatch] = useReducer(
    readingListReducer,
    initialState
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(state.books)
    );
  }, [state.books]);

  const addBook = (book) => {
    dispatch({
      type: "ADD_BOOK",
      payload: book,
    });
  };

  const removeBook = (bookId) => {
    dispatch({
      type: "REMOVE_BOOK",
      payload: bookId,
    });
  };

  const clearList = () => {
    dispatch({
      type: "CLEAR_LIST",
    });
  };

  return (
    <ReadingListContext.Provider
      value={{
        books: state.books,
        addBook,
        removeBook,
        clearList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);

  if (!context) {
    throw new Error(
      "useReadingList must be used within ReadingListProvider"
    );
  }

  return context;
}
