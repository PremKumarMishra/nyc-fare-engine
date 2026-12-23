import {type LatLngExpression,type LatLng, type LatLngBoundsExpression } from 'leaflet'
import React, { useEffect, useRef, useState} from 'react'
import { MapContainer,TileLayer,Marker,Popup } from 'react-leaflet'
import { Sun,Moon,LocateFixed,MapPin } from 'lucide-react'
import MapClickHandler from './MapClickHandler'
import { Shimmer } from './Shimmer'
import axios from 'axios'
import { useModal } from '../context/ModalContext'

interface ServerError 
{
  detail?: string | Array<{ msg: string; loc: string[] }>;
};

interface ResponseDataType
{
    pickup_zone : string,
    dropoff_zone : string,
    pickup_borough : string,
    dropoff_borough : string,
    passengers : number,
    distance: number,
    fare:number

}

const Home = () => {
    const NYC_CENTER:LatLngExpression = [40.7128, -74.0060];
    const NYC_MAX_BOUNDS:LatLngBoundsExpression = [[40.4774, -74.2591],[40.9176, -73.7002]];
    const [darkMode,setDarkMode] = useState<boolean>(() => localStorage.getItem("theme") === "dark")
    const [passengers,setPassengers] = useState("1");
    const [pickupPos,setPickupPos] = useState<LatLng | null>(null);
    const [dropoffPos,setDropoffPos] = useState<LatLng | null>(null);
    const [isFetching,setIsFetching] = useState<boolean>(false);
    const [data,setData] = useState< ResponseDataType| null>(null);

    const {showInfo, showError, closeModal} = useModal();


    //Theme Use Effect
    useEffect(() => {
        const root = document.documentElement;
        if(darkMode)
        {
            root.classList.add("dark")
            localStorage.setItem("theme","dark")
        }
        else
        {
            root.classList.remove("dark")
            localStorage.setItem("theme","light")
        }

    },[darkMode])

    const handleMapClick = (latlng : LatLng) =>
    {
        if (!pickupPos)
        {
            setPickupPos(latlng);
        }
        else if (!dropoffPos)
        {
            setDropoffPos(latlng);
        }

    }

    const getEstimatedFare = async () =>
    {   
        setIsFetching(true);
        setData(null);
        const payload = {
            pickup : new Date().toISOString(),
            passengers : passengers,
            pickup_zone : {
                lat : pickupPos?.lat,
                lng : pickupPos?.lng
            },
            dropoff_zone : {
                lat : dropoffPos?.lat,
                lng : dropoffPos?.lng
            }
        }
        try
        {
            const resp = await axios.post<ResponseDataType>(`${import.meta.env.VITE_API_URL}/predict`,payload);
            setData(resp.data||null);
            
        }
        catch (err)
        {
            if (axios.isAxiosError<ServerError>(err))
            {
                const serverDetail = err.response?.data?.detail;
                const message = typeof serverDetail === 'string' ? serverDetail : JSON.stringify(serverDetail) || err.message || 'Failed to retrieve fare'
                showError(message);
            }
            else
            {
                showError("Unknown error occured");
            }
            
        }
        finally
        {
            setIsFetching(false);
        }
    }

    return (
        <main className='flex-1 w-full max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'>
            <div className='lg:col-span-7 bg-white dark:bg-slate-900 dark:border-slate-800 p-3 rounded-2xl border border-slate-200 shadow-sm transition-colors'>
                <div className="h-[420px] w-full rounded-xl overflow-hidden isolate">
                    <MapContainer attributionControl={false} maxBounds={NYC_MAX_BOUNDS} minZoom={10} center={NYC_CENTER} zoom={13} touchZoom={true} scrollWheelZoom={true} className='z-0 h-full w-full'>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <MapClickHandler onMapClick={handleMapClick}/>
                            {pickupPos && (
                                <Marker position={pickupPos}>
                                    <Popup>
                                        <div className="flex flex-col gap-1">
                                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">Pickup Location</span>
                                            <button
                                                type="button"
                                                onClick={(e) => {setPickupPos(null);e.stopPropagation()}}
                                                className="text-xs text-red-600 dark:text-rose-400 underline text-left">
                                                Remove Pickup
                                            </button>
                                        </div>
                                    </Popup>
                                </Marker>
                                )}

                                {dropoffPos && (
                                <Marker position={dropoffPos}>
                                    <Popup>
                                        <div className="flex flex-col gap-1">
                                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">Dropoff Location</span>
                                            <button
                                                type="button"
                                                onClick={(e) => {setDropoffPos(null);e.stopPropagation()}}
                                                className="text-xs text-red-600 dark:text-rose-400 underline text-left">
                                                Remove Dropoff
                                            </button>
                                        </div>
                                    </Popup>
                                </Marker>
                            )}
                    </MapContainer>
                </div>
            </div>
            <div className='lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-5 transition-colors'>
                <div className="flex flex-col gap-3">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 flex items-center gap-3 transition-colors">
                        {/* <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" /> */}
                        <LocateFixed size={18} className='text-emerald-500 shrink-0'/>
                        <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                Pickup Location
                            </p>
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                                {data?.pickup_zone
                                ? `${data.pickup_zone} (${data.pickup_borough})`
                                : pickupPos
                                ? `${pickupPos.lat.toFixed(4)}, ${pickupPos.lng.toFixed(4)}`
                                : 'Not selected'}
                            </p>
                        </div>
                    </div>

                    {/* Dropoff Row */}
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border dark:border-slate-700/70 border-slate-200 flex items-center gap-3">
                        {/* <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" /> */}
                        <MapPin size={18} className='text-rose-500 shrink-0'/>
                        <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                Dropoff Location
                            </p>
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                                {data?.dropoff_zone
                                ? `${data.dropoff_zone} (${data.dropoff_borough})`
                                : dropoffPos
                                ? `${dropoffPos.lat.toFixed(4)}, ${dropoffPos.lng.toFixed(4)}`
                                : 'Not selected'}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-slate-900 transition-colors">
                        <label htmlFor="passengers" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            Passengers
                        </label>
                        <select id="passengers" value={passengers} onChange={(e) => setPassengers(e.target.value)} className="text-sm font-semibold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-amber-400">
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                            <option value="4">4</option>
                        </select>
                    </div>
                    {isFetching ? (
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 flex items-center justify-between">
                            <div className="flex flex-col gap-2">
                                <Shimmer className="h-3 w-24 rounded" />
                                <Shimmer className="h-8 w-28 rounded-lg" />
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <Shimmer className="h-3 w-16 rounded" />
                                <Shimmer className="h-3 w-20 rounded" />
                            </div>
                        </div>
                        ) : (
                        data && (
                            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-400">Estimated Fare</p>
                                    <p className="text-3xl font-extrabold text-slate-900 dark:text-white">${data.fare.toFixed(2)}</p>
                                </div>
                                <div className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-300 text-right">
                                    <p className="font-semibold text-slate-800 dark:text-slate-100">{`${data.distance.toFixed(2)} miles`}</p>
                                    <p>{`${data.passengers} ${data.passengers === 1 ? 'passenger' : 'passengers'}`}</p>
                                </div>
                            </div>
                        )
                    )
                    }
                </div>
                <button type="button" onClick={getEstimatedFare} disabled={!pickupPos || !dropoffPos || isFetching} className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-sm transition disabled:opacity-40 disabled:pointer-events-none cursor-pointer">
                    {isFetching ? 'Estimating...' : 'Get fare'}
                </button>
            </div>
        </main>
    )
}

export default Home
