import { Route, Routes } from "react-router-dom";
import PageCategories from "./pages/PageCategories";
import HomePage from "./pages/HomePage";
import Details from "./pages/Details";
import Layout from "./layout/Layout";
import AddProduct from "./pages/AddProduct";
import NumberedProducts from "./pages/NumberedProducts";
import LoadMoreProducts from "./pages/LoadMoreProducts";
import OrderStatusWidget from "./components/OrderStatusWidget";



export default function App() {
  return (
    <Layout>
      <OrderStatusWidget />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products/:id" element={<Details />} />
        <Route path="/categories" element={<PageCategories />} />
        <Route path="/addproduct" element={<AddProduct />} />
        <Route path="/numbered" element={<NumberedProducts />} />
        <Route path="/load-more" element={<LoadMoreProducts />} />
      </Routes>
    </Layout>
  );
}