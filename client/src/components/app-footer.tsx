import { Globe } from "lucide-react";

export function AppFooter() {
  return (
    <footer className="bg-neutral text-white mt-12 py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-6 md:mb-0">
            <div className="flex items-center mb-2">
              <Globe className="h-5 w-5 mr-2" />
              <h2 className="font-heading text-xl font-bold">Project 287 Group 4</h2>
            </div>
            <p className="text-white text-opacity-70 text-sm">
              Compute different mathematical image problems through Intelligent AI Chatbots image analysis
            </p>
            <p className="text-white text-opacity-70 text-sm">
              Developed by 
              <a href="#" className=" font-heading text-xl font-bold text-white hover:text-accent transition duration-200"> Viswa Surya Kumar Suvvada, </a>
              <a href="#" className="  font-heading text-xl font-bold text-white hover:text-accent transition duration-200"> Aishwarya Ashok Indi, </a>
              <a href="#" className=" font-heading text-xl font-bold text-white hover:text-accent transition duration-200"> Sreya Atluri, </a>
              <a href="#" className=" font-heading text-xl font-bold text-white hover:text-accent transition duration-200"> Sri Ram  </a>
            
            
               
               
            </p>

          </div>
          
          <div className="text-center md:text-right">
            <p className="text-white text-opacity-70 text-sm">© {new Date().getFullYear()} Project 287 Group 4</p>
            <div className="mt-2 flex items-center justify-center md:justify-end space-x-4">
              <a href="#" className="text-white hover:text-accent transition duration-200">Privacy Policy</a>
              <a href="#" className="text-white hover:text-accent transition duration-200">Terms of Use</a>
              <a href="#" className="text-white hover:text-accent transition duration-200">Contact</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
