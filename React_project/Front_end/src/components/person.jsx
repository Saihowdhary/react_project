function Person({obj}){
  return (
    <>
      <h3>
        {obj.name}
      </h3> 
      <p>{obj.age}</p>
      <p>{obj.email}</p>
    </>
  )
}

export default Person;