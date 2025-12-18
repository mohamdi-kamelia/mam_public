import { Button } from "@/components/ui/button";

interface SignModalProps {
    isOpen: boolean;
    signText: string;
    signFilter: string;
    onClose: () => void;
}

export const SignModal = ({ isOpen, signText, signFilter, onClose }: SignModalProps) => {
    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-[#989ced39]">
            <div className="w-[600px] bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col p-6">
                <h2 className="text-3xl font-bold text-gray-800 mb-4 text-center">
                    {signText}
                </h2>
                
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                    <p className="text-sm font-semibold text-blue-800 mb-2">
                        FILTER / CATÉGORIE:
                    </p>
                    <p className="text-2xl font-bold text-blue-900">
                        {signFilter}
                    </p>
                </div>

                <div className="bg-gray-50 rounded p-4 mb-4">
                    <p className="text-sm text-gray-600 mb-2">
                        <strong>Test Information:</strong>
                    </p>
                    <p className="text-xs text-gray-500">
                        This modal shows the filter value from the database.<br/>
                        In production, this could be used to filter library content,<br/>
                        open search interfaces, or display relevant resources.
                    </p>
                </div>

                <div className="w-full flex justify-center">
                    <Button
                        onClick={onClose}
                        className="bg-red-600 text-white hover:bg-red-700 px-8 py-3 rounded font-semibold text-lg"
                    >
                        Fermer
                    </Button>
                </div>
            </div>
        </div>
    );
};