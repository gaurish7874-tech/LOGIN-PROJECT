import { useLocation } from 'react-router-dom';
import './App.css';
function Home() {
  const location = useLocation();
  const { email, password } = location.state || {};

  return (
    <div className='div2'>
      <h1 className='H1'>Welcome to Home Page</h1>
      <h2 className='H1'>You can RE-check your credentials</h2>


      <div className='gaurish'>
      <p><b>Email:</b> {email}</p>
      <p ><b>Password:</b> {password}</p>
        </div>

    </div>
  );
}

export default Home;






    // API route to get all users
    //     app.get("/get-users", async (req, res) => {
    //       try {
    //         const users = await db.collection(collectionName).find().toArray();
    //         res.status(200).json(users);
    //       } catch (err) {
    //         console.error("❌ Fetch Error:", err);
    //         res.status(500).json({ message: "Error fetching users" });
    //       }
    //     });





       //     const isvalidpass = await checkpass(hashedPassword);
    //     console.log(isvalidpass, 'isvalidpass>>>>>>>>>>>>>>>>>>');


    //     const newUser = {
    //       email: users.email,
    //       password: hashedPassword
    //     };
    //     const result = await db.collection(collectionName).insertOne(newUser); 

    //     res.status(201).json({
    //       message: "User added successfully",
    //       insertedId: result.insertedId,
    //     });
    //   } catch (err) {
    //     console.error("❌ Insert Error:", err);
    //     res.status(500).json({ message: "Error adding user" });
    //   }
    // });


    // async function checkpass(hashedPassword) {

    //   const isMatch = await bcrypt.compare("password", hashedPassword);

    //   return isMatch;

    // }