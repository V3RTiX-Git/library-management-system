import { useEffect, useReducer } from "react";
import { ReadingListContext } from "./ReadingListStore";

const STORAGE_KEY = "library-reading-list";

function getInitialReadingList() {
  try {
    const savedList = localStorage.getItem(STORAGE_KEY);
    return savedList ? JSON.parse(savedList) : [];
  } catch {
    return [];
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case "ADD_BOOK": {
      const book = action.payload;

      const alreadyExists = state.books.some(
        (item) => item.id === book.id,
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
          (book) => book.id !== action.payload,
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
    undefined,
    () => ({
      books: getInitialReadingList(),
    }),
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(state.books),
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