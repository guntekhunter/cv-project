"use client";
import { useEffect, useState } from "react";
import ModalSubscription from "../component/modal/ModalSubscription";
import { getAllCv, getUsers } from "../fetch/get/fetch";

export default function page() {
  const [users, setUsers] = useState([]);
  const [cvs, setCvs] = useState<any>([]);

  useEffect(() => {
    const fetch = async () => {
      const res = await getUsers();
      const resCvs = await getAllCv();

      setUsers(res?.data.users);
      setCvs(resCvs?.data.cvs);
    };

    fetch();
  }, []);

  return (
    <div className="w-full flex flex-col items-center min-h-screen bg-white py-[6rem] text-black">
      <div className="w-[95%] rounded-lg p-6 space-y-[1rem]">
        <div className="w-full grid grid-cols-2 md:grid-cols-2 gap-[1rem]">
          <div className="p-[2rem] rounded-md border shadow-sm space-y-[1rem] bg-gradient-to-b from-green-300  to-green-400 text-white">
            <p className="text-gray-100">Users</p>
            <p className="text-[2rem] font-bold">{users?.length ?? 0}</p>
          </div>

          <div className="p-[2rem] rounded-md border shadow-sm space-y-[1rem]">
            <p className="text-gray-600">Cv</p>
            <p className="text-[2rem] font-bold">{cvs?.length ?? 0}</p>
          </div>
          <div className="p-[2rem] rounded-md border shadow-sm space-y-[1rem]"></div>
          <div className="p-[2rem] rounded-md border shadow-sm space-y-[1rem]">
            <p className="text-gray-600">Template 1</p>
            <p className="text-[2rem] font-bold">
              {cvs?.filter((cv: any) => cv.type === 0).length ?? 0}
            </p>
          </div>
          <div className="p-[2rem] rounded-md border shadow-sm space-y-[1rem]">
            <p className="text-gray-600">Template 2</p>
            <p className="text-[2rem] font-bold">
              {cvs?.filter((cv: any) => cv.type === 1).length ?? 0}
            </p>
          </div>
          <div className="p-[2rem] rounded-md border shadow-sm space-y-[1rem]">
            <p className="text-gray-600">Template 3</p>
            <p className="text-[2rem] font-bold">
              {cvs?.filter((cv: any) => cv.type === 2).length ?? 0}
            </p>
          </div>
        </div>
        <div className="">
          <div className="p-[2rem] rounded-md border shadow-sm space-y-[1rem]">
            <div className="p-[1rem] rounded-md border shadow-sm space-y-[1rem] text-[.8rem]">
              {users?.map((user: any) =>
                user.insight ? (
                  <div
                    key={user.id}
                    className="p-[1rem] rounded-md border shadow-sm space-y-[1rem] text-[.8rem]"
                  >
                    <p className="font-bold text-[.5rem]">
                      {user.email ? `*******${user.email.slice(-12)}` : ""}
                    </p>
                    <p className="font-light">{user.insight}</p>
                  </div>
                ) : null
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
