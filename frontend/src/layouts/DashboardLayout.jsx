import { Link, useNavigate } from "react-router-dom";

function DashboardLayout({ children }) {

    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem("user")
    );

    const logout = () => {

        localStorage.removeItem("token");

        localStorage.removeItem("user");

        navigate("/");
    };

    return (

        <div className="flex min-h-screen bg-gray-900 text-white">

            {/* SIDEBAR */}

            <div className="w-64 bg-gray-800 p-5">

                <h1 className="text-3xl font-bold mb-10 text-green-400">
                    POS Coffee
                </h1>

                <nav className="flex flex-col gap-4">

                    <Link
                        to="/dashboard"
                        className="hover:text-green-400"
                    >
                        Dashboard
                    </Link>

                    <Link
                        to="/products"
                        className="hover:text-green-400"
                    >
                        Products
                    </Link>

                    <Link
                        to="/vendors"
                        className="hover:text-green-400"
                    >
                        Vendors
                    </Link>

                    <Link
                        to="/transactions"
                        className="hover:text-green-400"
                    >
                        Transactions
                    </Link>

                </nav>

            </div>

            {/* CONTENT */}

            <div className="flex-1">

                {/* NAVBAR */}

                <div className="bg-gray-800 p-5 flex justify-between">

                    <div>

                        Welcome,
                        <span className="ml-2 font-bold">
                            {user?.name}
                        </span>

                    </div>

                    <button
                        onClick={logout}
                        className="bg-red-500 px-4 py-2 rounded-lg"
                    >
                        Logout
                    </button>

                </div>

                {/* PAGE */}

                <div className="p-10">

                    {children}

                </div>

            </div>

        </div>
    );
}

export default DashboardLayout;