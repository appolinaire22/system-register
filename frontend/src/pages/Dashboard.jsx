import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [books, setBooks] = useState([]);
  const [showAddBook, setShowAddBook] = useState(false);
  const [showDeleteBook, setShowDeleteBook] = useState(false);
  const [showUpdateBook, setShowUpdateBook] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    nameuser: user?.name || "",
  });

  const [reviewData, setReviewData] = useState({
    bookId: "",
    reviewText: "",
    rating: "",
  });

  const [deleteBookId, setDeleteBookId] = useState("");
  const [updateBookId, setUpdateBookId] = useState("");
  const [updateBookData, setUpdateBookData] = useState({
    title: "",
    author: "",
  });

  useEffect(() => {
    if (!user || !token) {
      navigate("/");
      return;
    }
    fetchBooks();
  }, [user, token, navigate]);

  const fetchBooks = async () => {
    try {
      const res = await axios.get("http://localhost:5000/books");
      setBooks(res.data);
    } catch (error) {
      console.log("Error fetching books:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  // ADMIN FUNCTIONS
  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!newBook.title || !newBook.author) {
      setMessage("Please enter title and author");
      return;
    }

    setLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      await axios.post("http://localhost:5000/books", newBook, config);
      setMessage("✓ Book added successfully!");
      setNewBook({ title: "", author: "", nameuser: user?.name });
      setShowAddBook(false);
      setTimeout(() => {
        fetchBooks();
        setMessage("");
      }, 1000);
    } catch (error) {
      setMessage("Failed to add book");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBook = async (e) => {
    e.preventDefault();
    if (!deleteBookId) {
      setMessage("Please enter book ID");
      return;
    }

    setLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      await axios.delete(`http://localhost:5000/books/${deleteBookId}`, config);
      setMessage("✓ Book deleted successfully!");
      setDeleteBookId("");
      setShowDeleteBook(false);
      setTimeout(() => {
        fetchBooks();
        setMessage("");
      }, 1000);
    } catch (error) {
      setMessage("Failed to delete book");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBook = async (e) => {
    e.preventDefault();
    if (!updateBookId || !updateBookData.title || !updateBookData.author) {
      setMessage("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      await axios.put(
        `http://localhost:5000/books/${updateBookId}`,
        updateBookData,
        config,
      );
      setMessage("✓ Book updated successfully!");
      setUpdateBookId("");
      setUpdateBookData({ title: "", author: "" });
      setShowUpdateBook(false);
      setTimeout(() => {
        fetchBooks();
        setMessage("");
      }, 1000);
    } catch (error) {
      setMessage("Failed to update book");
    } finally {
      setLoading(false);
    }
  };

  // BORROWER FUNCTIONS
  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!reviewData.bookId || !reviewData.reviewText || !reviewData.rating) {
      setMessage("Please fill all review fields");
      return;
    }

    setLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      await axios.post(
        "http://localhost:5000/reviews",
        {
          bookId: reviewData.bookId,
          reviewText: reviewData.reviewText,
          rating: reviewData.rating,
          borrowerName: user?.name,
        },
        config,
      );
      setMessage("✓ Review added successfully!");
      setReviewData({ bookId: "", reviewText: "", rating: "" });
      setShowReview(false);
      setTimeout(() => {
        setMessage("");
      }, 1500);
    } catch (error) {
      setMessage("Failed to add review");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Header */}
      <nav className="bg-gradient-to-r from-purple-600 to-blue-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-white">
              📚 Library Management
            </h1>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-white">
              <p className="font-semibold">{user?.name}</p>
              <p className="text-sm opacity-90 capitalize">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-semibold transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Message Alert */}
        {message && (
          <div className="mb-6 p-4 bg-green-500 text-white rounded-lg shadow-lg">
            {message}
          </div>
        )}

        {/* ADMIN DASHBOARD */}
        {user?.role === "admin" && (
          <div>
            <h2 className="text-3xl font-bold text-white mb-8">
              Admin Dashboard
            </h2>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <button
                onClick={() => {
                  setShowAddBook(!showAddBook);
                  setShowDeleteBook(false);
                  setShowUpdateBook(false);
                }}
                className="bg-green-500 hover:bg-green-600 text-white py-4 px-6 rounded-lg font-bold text-lg transition transform hover:scale-105"
              >
                ➕ Add New Book
              </button>
              <button
                onClick={() => {
                  setShowUpdateBook(!showUpdateBook);
                  setShowAddBook(false);
                  setShowDeleteBook(false);
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white py-4 px-6 rounded-lg font-bold text-lg transition transform hover:scale-105"
              >
                ✏️ Update Book
              </button>
              <button
                onClick={() => {
                  setShowDeleteBook(!showDeleteBook);
                  setShowAddBook(false);
                  setShowUpdateBook(false);
                }}
                className="bg-red-500 hover:bg-red-600 text-white py-4 px-6 rounded-lg font-bold text-lg transition transform hover:scale-105"
              >
                🗑️ Delete Book
              </button>
            </div>

            {/* Add Book Form */}
            {showAddBook && (
              <div className="bg-gray-800 p-8 rounded-lg mb-8 border-2 border-green-500">
                <h3 className="text-2xl font-bold text-white mb-6">
                  Add New Book
                </h3>
                <form onSubmit={handleAddBook} className="space-y-4">
                  <div>
                    <label className="block text-white mb-2 font-semibold">
                      Book Title
                    </label>
                    <input
                      type="text"
                      value={newBook.title}
                      onChange={(e) =>
                        setNewBook({ ...newBook, title: e.target.value })
                      }
                      placeholder="Enter book title"
                      className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-white mb-2 font-semibold">
                      Author
                    </label>
                    <input
                      type="text"
                      value={newBook.author}
                      onChange={(e) =>
                        setNewBook({ ...newBook, author: e.target.value })
                      }
                      placeholder="Enter author name"
                      className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-500 text-white font-bold py-3 rounded-lg transition"
                  >
                    {loading ? "Adding..." : "Add Book"}
                  </button>
                </form>
              </div>
            )}

            {/* Update Book Form */}
            {showUpdateBook && (
              <div className="bg-gray-800 p-8 rounded-lg mb-8 border-2 border-blue-500">
                <h3 className="text-2xl font-bold text-white mb-6">
                  Update Book
                </h3>
                <form onSubmit={handleUpdateBook} className="space-y-4">
                  <div>
                    <label className="block text-white mb-2 font-semibold">
                      Book ID
                    </label>
                    <input
                      type="text"
                      value={updateBookId}
                      onChange={(e) => setUpdateBookId(e.target.value)}
                      placeholder="Enter book ID to update"
                      className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-white mb-2 font-semibold">
                      New Title
                    </label>
                    <input
                      type="text"
                      value={updateBookData.title}
                      onChange={(e) =>
                        setUpdateBookData({
                          ...updateBookData,
                          title: e.target.value,
                        })
                      }
                      placeholder="Enter new title"
                      className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-white mb-2 font-semibold">
                      New Author
                    </label>
                    <input
                      type="text"
                      value={updateBookData.author}
                      onChange={(e) =>
                        setUpdateBookData({
                          ...updateBookData,
                          author: e.target.value,
                        })
                      }
                      placeholder="Enter new author"
                      className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-500 text-white font-bold py-3 rounded-lg transition"
                  >
                    {loading ? "Updating..." : "Update Book"}
                  </button>
                </form>
              </div>
            )}

            {/* Delete Book Form */}
            {showDeleteBook && (
              <div className="bg-gray-800 p-8 rounded-lg mb-8 border-2 border-red-500">
                <h3 className="text-2xl font-bold text-white mb-6">
                  Delete Book
                </h3>
                <form onSubmit={handleDeleteBook} className="space-y-4">
                  <div>
                    <label className="block text-white mb-2 font-semibold">
                      Book ID to Delete
                    </label>
                    <input
                      type="text"
                      value={deleteBookId}
                      onChange={(e) => setDeleteBookId(e.target.value)}
                      placeholder="Enter book ID"
                      className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-500 text-white font-bold py-3 rounded-lg transition"
                  >
                    {loading ? "Deleting..." : "Delete Book"}
                  </button>
                </form>
              </div>
            )}

            {/* Books List */}
            <div className="bg-gray-800 p-8 rounded-lg">
              <h3 className="text-2xl font-bold text-white mb-6">
                📖 All Books
              </h3>
              {books.length === 0 ? (
                <p className="text-gray-400">No books available</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-white">
                    <thead className="bg-gray-700">
                      <tr>
                        <th className="px-4 py-3 text-left">ID</th>
                        <th className="px-4 py-3 text-left">Title</th>
                        <th className="px-4 py-3 text-left">Author</th>
                        <th className="px-4 py-3 text-left">Added By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {books.map((book) => (
                        <tr
                          key={book.id}
                          className="border-b border-gray-700 hover:bg-gray-700 transition"
                        >
                          <td className="px-4 py-3">{book.id}</td>
                          <td className="px-4 py-3">{book.title}</td>
                          <td className="px-4 py-3">{book.author}</td>
                          <td className="px-4 py-3">{book.nameuser}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* BORROWER DASHBOARD */}
        {user?.role === "borrower" && (
          <div>
            <h2 className="text-3xl font-bold text-white mb-8">
              Borrower Dashboard
            </h2>

            {/* Review Button */}
            <div className="mb-8">
              <button
                onClick={() => setShowReview(!showReview)}
                className="bg-purple-500 hover:bg-purple-600 text-white py-4 px-8 rounded-lg font-bold text-lg transition transform hover:scale-105"
              >
                ⭐ Add Review
              </button>
            </div>

            {/* Add Review Form */}
            {showReview && (
              <div className="bg-gray-800 p-8 rounded-lg mb-8 border-2 border-purple-500">
                <h3 className="text-2xl font-bold text-white mb-6">
                  Write a Review
                </h3>
                <form onSubmit={handleAddReview} className="space-y-4">
                  <div>
                    <label className="block text-white mb-2 font-semibold">
                      Select Book
                    </label>
                    <select
                      value={reviewData.bookId}
                      onChange={(e) =>
                        setReviewData({ ...reviewData, bookId: e.target.value })
                      }
                      className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="">Choose a book to review</option>
                      {books.map((book) => (
                        <option key={book.id} value={book.id}>
                          {book.title} - {book.author}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-white mb-2 font-semibold">
                      Rating (1-5)
                    </label>
                    <select
                      value={reviewData.rating}
                      onChange={(e) =>
                        setReviewData({ ...reviewData, rating: e.target.value })
                      }
                      className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="">Select rating</option>
                      <option value="1">⭐ 1 - Poor</option>
                      <option value="2">⭐⭐ 2 - Fair</option>
                      <option value="3">⭐⭐⭐ 3 - Good</option>
                      <option value="4">⭐⭐⭐⭐ 4 - Very Good</option>
                      <option value="5">⭐⭐⭐⭐⭐ 5 - Excellent</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-white mb-2 font-semibold">
                      Your Review
                    </label>
                    <textarea
                      value={reviewData.reviewText}
                      onChange={(e) =>
                        setReviewData({
                          ...reviewData,
                          reviewText: e.target.value,
                        })
                      }
                      placeholder="Write your review here..."
                      rows="5"
                      className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-500 text-white font-bold py-3 rounded-lg transition"
                  >
                    {loading ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              </div>
            )}

            {/* Books Available to Review */}
            <div className="bg-gray-800 p-8 rounded-lg">
              <h3 className="text-2xl font-bold text-white mb-6">
                📚 Available Books
              </h3>
              {books.length === 0 ? (
                <p className="text-gray-400">No books available</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {books.map((book) => (
                    <div
                      key={book.id}
                      className="bg-gray-700 p-6 rounded-lg border-l-4 border-purple-500 hover:border-purple-400 transition"
                    >
                      <h4 className="text-xl font-bold text-white mb-2">
                        {book.title}
                      </h4>
                      <p className="text-gray-300 mb-2">
                        <span className="font-semibold">Author:</span>{" "}
                        {book.author}
                      </p>
                      <p className="text-gray-400 text-sm">
                        <span className="font-semibold">Added by:</span>{" "}
                        {book.nameuser}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
