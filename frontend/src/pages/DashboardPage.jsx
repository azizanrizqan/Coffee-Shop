import DashboardLayout from "../layouts/DashboardLayout";

function DashboardPage() {

    return (

        <DashboardLayout>

            <h1 className="text-4xl font-bold mb-10">
                Dashboard
            </h1>

            <div className="grid grid-cols-4 gap-6">

                <div className="bg-gray-800 p-6 rounded-xl">

                    <h2 className="text-gray-400">
                        Total Products
                    </h2>

                    <p className="text-3xl font-bold mt-2">
                        10
                    </p>

                </div>

                <div className="bg-gray-800 p-6 rounded-xl">

                    <h2 className="text-gray-400">
                        Total Vendors
                    </h2>

                    <p className="text-3xl font-bold mt-2">
                        5
                    </p>

                </div>

                <div className="bg-gray-800 p-6 rounded-xl">

                    <h2 className="text-gray-400">
                        Transactions
                    </h2>

                    <p className="text-3xl font-bold mt-2">
                        20
                    </p>

                </div>

                <div className="bg-gray-800 p-6 rounded-xl">

                    <h2 className="text-gray-400">
                        Revenue
                    </h2>

                    <p className="text-3xl font-bold mt-2">
                        Rp 5.000.000
                    </p>

                </div>

            </div>

        </DashboardLayout>
    );
}

export default DashboardPage;