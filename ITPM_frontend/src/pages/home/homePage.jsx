import { Route, Routes } from "react-router-dom";
import Header from "../../components/header";
import Contact from "./contact";
import Gallery from "./gallery";
import Items from "./items";
import Home from "./home";
import ErrorNotFound from "./error";
import ProductOverview from "./productOverview";
import { Footer } from "../../components/footer";
import UserProfile from "./userProfile";
import Detailsoverview from "./Adddetails";
import Shop from "./shop";
import Work from "./Work";
import Profile from "../../pages/profile/profile";
import SoldItems from "./SoldItems";

import Editoverview from "../admin/Edituser";

export default function HomePage(){
    return(
        <>
           <Header/>
           
           <div className="min-h-[calc(100vh-100px)] w-full bg-primary">
           <Routes path="/*">
              <Route path="/contact" element = {<Contact/>}/>
              <Route path="/gallery" element = {<Gallery/>}/>
              <Route path="/items" element = {<Items/>}/>
              <Route path="/" element = {<Home/>}/>
              <Route path="/userPage" element = {<UserProfile/>}/>
              <Route path="/product/:key" element = {<ProductOverview/>}/>
              <Route path="/*" element = {<ErrorNotFound/>}/>
              <Route path="/details" element = {<Detailsoverview/>}/>
              <Route path="/shop" element={<Shop/>}/>
              <Route path="/work" element={<Work/>}/>
              <Route path="/profile" element={<Profile/>}/>
              <Route path="/sold-items" element={<SoldItems/>}/>
              
              <Route path="/edituser/:name" element = {<Editoverview/>}/>
             </Routes> 

             <Footer/>
           </div>
        </>
    )
}