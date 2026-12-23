import {BrowserRouter,Routes,Route} from 'react-router-dom'
import 'leaflet/dist/leaflet.css';
import './index.css'
import Home from './components/Home'
import Study from './components/Study'
import Layout from './components/Layout';


function App()
{
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout/>}>
                    <Route path='/' element={<Home/>} />
                    <Route path='/study' element = {<Study/>}/>
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

export default App
