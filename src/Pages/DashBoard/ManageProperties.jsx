
import { useQuery } from "@tanstack/react-query";
import usePrivetAxios from "../../Hooks/usePrivetAxios";
import LoadingSpin from "../../Components/Shared/LoadingSpin";
import toast from "react-hot-toast";

import SectionTitle from "../../Components/Shared/SectionTitle";
import { Helmet } from "react-helmet";
import jsPDF from "jspdf";
import html2canvas from "html2canvas-pro";
import { useRef } from "react";



const ManageProperties = () => {
  const printRef=useRef()
  
    const axiosPrivate=usePrivetAxios()
    const {data:allProperty=[],isLoading,refetch}=useQuery({
        queryKey:['property'],
        queryFn:async () => {
            const data=await  axiosPrivate('/property')
            return data.data
        }
    }) 
   
    const handleVarifyStatus=async(id,Vstatus)=>{
         axiosPrivate.patch(`/property-varification/${id}`,
          {varification:Vstatus}
         ).then(()=>{
            toast.success(`This property is ${Vstatus}`)
            if(Vstatus==='verified' || Vstatus==='rejected' ){
          refetch()
            }
          }
         )
         .catch(()=>{
              toast.error('varification failed')
         }
         

         )
    }
    const handleDownload=async()=>{
      const element=printRef.current

   
   const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  // Step 3: Add image to PDF
  pdf.addImage(imgData, 'PNG', 0, 10, imgWidth, imgHeight);

  // Step 4: Save
  pdf.save(' Property history.pdf');
   
    }
    if(isLoading) return <LoadingSpin></LoadingSpin>
    return (
        <div className="mt-10 mb-12">
           <Helmet>
        <title>ManageProperties | Dream Nest Real Estate</title>
         </Helmet>
          <div className="flex justify-between items-center" >
           
          <div className="flex-1"> <SectionTitle head={'Manage All Property'}></SectionTitle></div>
          <div>
           <button onClick={handleDownload} className="btn ">Download property history
           </button>
          </div>
          </div>

        <div className="overflow-x-auto" ref={printRef}>
<table className="table table-zebra text-center">
{/* head */}
<thead>
  <tr>
    <th>#</th>
    <th>Property Title</th>
    <th>Location</th>
    <th>Agent Name</th>
    <th>Agent Email</th>
    <th>Price Range</th>
    <th>
        Action
    </th>
  </tr>
</thead>
<tbody>
  {allProperty.map((property,index)=><tr key={property._id}>
    <th>{index+1}</th>
    <td>{property?.propertyName}</td>
    <td>{property?.location}</td>
    <td>{property?.agentName}</td>
    <td>{property?.agentEmail}</td>
    <td>${property?.minPrice}-${property?.maxPrice}</td>
    <td>
        <div className="space-x-3 flex gap-3">
           {
            property?.varifyStatus==='verified' ?
             <button className="btn bg-yellow-200 ">Verified</button>
             :
             <button onClick={()=>handleVarifyStatus(property._id,"verified")} className="btn bg-yellow-200 ">Accept</button>
           } 
           {
            property?.varifyStatus==='verified'|| <button disabled={ property?.varifyStatus=='rejected'} onClick={()=>handleVarifyStatus(property._id,"rejected")} className="btn  bg-red-400">Reject</button>
           }
            
            
        </div>
    </td>
  </tr>)}
  
  
</tbody>
</table>
</div>
    </div>
    );
};

export default ManageProperties;