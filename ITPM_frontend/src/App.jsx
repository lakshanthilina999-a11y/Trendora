import './App.css';
import AdminPage from './pages/admin/adminPage';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import HomePage from './pages/home/homePage';
import LoginPage from './pages/login/login';
import RegisterPage from './pages/register/register';
import Testing from './components/testing';
import AddPeople from './components/People_mng/placePeople/addPeople';
import People from './components/People_mng/retrievePeople/people';
import EditPeople from './components/People_mng/UpdatePeople/editPeople';
import AddEmployee from './components/placeEmployee/addEmployee';
import Employee from './components/RetriveEmployee/Employee';
import EditEmployee from './components/updateEmployee/editEmployee';
import Order from './pages/Stocks/RetriveOrder/Order';
import AddOrder from './pages/Stocks/placeOrder/AddOrder';
import EditOrder from './pages/Stocks/updateOrder/editOrder';
import OrderSummary from './pages/payment/OrderSummary';
import PaymentPage from './pages/payment/PaymentPage';
import PaymentSuccessPage from './pages/payment/PaymentSuccessPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes path="/*"> 
        <Route path = "/testing" element = {<Testing/>}/>
        <Route path = "/admin/*" element={
          <ProtectedRoute>
            <AdminPage />
          </ProtectedRoute>
        }/>
        <Route path = "/*" element = {<HomePage/>}/>
        <Route path = "/login" element = {<LoginPage/>}/>
        <Route path = "/register" element = {<RegisterPage/>}/>
        <Route path = "/order-summary/:name" element = {<OrderSummary/>}/>
        <Route path = "/payment" element = {<PaymentPage/>}/>
        <Route path = "/payment-success" element = {<PaymentSuccessPage/>}/>
        <Route path="/addpeople" element={<AddPeople />} />
        <Route path="/editpeople/:id" element={<EditPeople/>} /> 
        <Route path="/createemp" element={<AddEmployee />} />     
        <Route path="/editemp/:id" element={<EditEmployee/>} />   
        <Route path="/stocks" element={<Order />} />   
        <Route path="/addstocks" element={<AddOrder />} /> 
        <Route path="/editstocks/:id" element={<EditOrder />} />   
      </Routes>
    </BrowserRouter>
  );
}

export default App;
