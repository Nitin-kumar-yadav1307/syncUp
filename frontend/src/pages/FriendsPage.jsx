import { useQuery } from "@tanstack/react-query";
import { getMyFriends } from "../lib/api";
import { useNavigate } from "react-router";

const FriendsPage = () => {
  const navigate = useNavigate();

  const { data: friends, isLoading } = useQuery({
    queryKey: ["friends"],
    queryFn: getMyFriends,
  });

  if (isLoading) {
    return <p className="text-white">Loading friends...</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white mb-4">
        Your Friends
      </h1>

      {friends.length === 0 && (
        <p className="text-gray-400">You have no friends yet</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {friends.map((friend) => (
          <div
            key={friend._id}
            className="bg-[#0f172a] p-4 rounded-lg flex items-center gap-4"
          >
            <img
              src={friend.profilePic}
              alt={friend.fullName}
              className="w-12 h-12 rounded-full"
            />

            <div className="flex-1">
              <p className="text-white font-semibold">
                {friend.fullName}
              </p>
              <p className="text-sm text-gray-400">
                {friend.location}
              </p>
            </div>

            <button
              onClick={() => navigate(`/chat/${friend._id}`)}
              className="px-4 py-2 bg-blue-500 rounded text-white hover:bg-blue-600"
            >
              Message
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FriendsPage;
