export default function Loader() {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center 
                    justify-center z-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-14 h-14 border-4 border-purple-500 border-t-transparent 
                        rounded-full animate-spin"></div>
        <p className="text-purple-300 text-lg font-medium animate-pulse">
          Generating MCQs...
        </p>
      </div>
    </div>
  )
}