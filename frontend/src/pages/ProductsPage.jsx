import { useEffect, useState } from "react";

import DashboardLayout from "../layouts/DashboardLayout";

import api from "../api/axios";

function ProductsPage() {

    const [products, setProducts] = useState([]);

    const getProducts = async () => {

        try {

            const response =
                await api.get("/products");

            setProducts(response.data);

        } catch (error) {

            console.log(error);
        }
    };

    useEffect(() => {

        getProducts();

    }, []);

    return (

        <DashboardLayout>

            <div className="flex justify-between mb-8">

                <h1 className="text-4xl font-bold">
                    Products
                </h1>

                <button
                    className="bg-green-500 px-4 py-2 rounded-lg"
                >
                    Add Product
                </button>

            </div>

            <div className="bg-gray-800 rounded-xl overflow-hidden">

                <table className="w-full">

                    <thead className="bg-gray-700">

                        <tr>

                            <th className="p-4 text-left">
                                Name
                            </th>

                            <th className="p-4 text-left">
                                Vendor
                            </th>

                            <th className="p-4 text-left">
                                Stock
                            </th>

                            <th className="p-4 text-left">
                                Buy Price
                            </th>

                            <th className="p-4 text-left">
                                Sell Price
                            </th>

                        </tr>

                    </thead>

                    <tbody>

                        {products.map((product) => (

                            <tr
                                key={product.id}
                                className="border-t border-gray-700"
                            >

                                <td className="p-4">
                                    {product.name}
                                </td>

                                <td className="p-4">
                                    {product.vendor?.name}
                                </td>

                                <td className="p-4">
                                    {product.stock}
                                </td>

                                <td className="p-4">
                                    Rp {product.buy_price}
                                </td>

                                <td className="p-4">
                                    Rp {product.sell_price}
                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>

            </div>

        </DashboardLayout>
    );
}

export default ProductsPage;